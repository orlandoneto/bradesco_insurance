import datetime
import logging
import time
from typing import Optional

from celery import shared_task
from celery.signals import worker_shutdown
from django.conf import settings
from selenium.common import WebDriverException

from core.lib.digital_accept_quotation.service import get_digital_accept_service
from core.lib.login_bradesco_quotation.constants import LOGIN_URL
from core.lib.login_bradesco_quotation.exceptions import LoginBradescoException
from core.lib.process_bradesco_quotation.exceptions import ProcessBradescoQuotationException, \
    ValidationQuotationException, RuntimeProcessBradescoQuotationException
from core.lib.process_bradesco_quotation.models import ProposalInfo, PaymentInfo, BasicInfo, AddressInfo, ContactInfo, \
    DEFAULT_COVERAGES
from core.lib.process_bradesco_quotation.service import get_process_bradesco_quotation_service
from core.lib.proxy import proxy_client
from core.lib.webdriver.driver import new_driver, CustomWebDriver
from core.models import Quotation, Status, BradescoConfig

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
DELAY_RETRY = 2
NUM_WORKERS = 8
# =========================
# Driver singleton por worker
# =========================
driver_instance: Optional[CustomWebDriver] = None


def _create_driver() -> CustomWebDriver:
    return new_driver(
        headless=settings.SELENIUM_HEADLESS,
        proxy=proxy_client.get_fastest_proxy(
            for_url=LOGIN_URL
        ) if settings.SELENIUM_USE_PROXY else None
    )


def get_driver() -> CustomWebDriver:
    """
    Retorna a instância única do driver.
    Recria se o driver não existir ou estiver travado.
    """
    global driver_instance
    recreate = False

    if driver_instance is None:
        recreate = True
    else:
        try:
            logger.info(f'driver check: {driver_instance.current_url}')
        except WebDriverException:
            logger.warning("driver error, recreating...")
            try:
                driver_instance.quit()
            except (RuntimeError, Exception):
                pass
            recreate = True

    if recreate:
        driver_instance = _create_driver()
        logger.info("driver recreated.")

    logger.info(f'using driver {driver_instance.session_id}')

    return driver_instance


@worker_shutdown.connect
def shutdown_driver(signal=None, sender=None, **kwargs):
    logger.info('Shutting down driver')
    global driver_instance
    if driver_instance is not None:
        try:
            driver_instance.quit()
            logger.info("Driver encerrado no shutdown do worker.")
        except Exception as e:
            logger.error(f"Erro ao fechar driver no shutdown: {e}")
        driver_instance = None


@shared_task
def check_pending_quotations():
    logger.info('Checking pending quotations')
    processing_count = Quotation.objects.filter(status=Status.PROCESSING).count()
    if processing_count >= NUM_WORKERS:
        logger.info('Max numbers of workers')
        return
    to_process_count = NUM_WORKERS - processing_count
    if to_process_count <= 0:
        logger.info('Max number of workers')
        return
    quotations_to_process = Quotation.objects.filter(status=Status.PENDING).order_by('created_at')[0:to_process_count]
    for quotation_to_process in quotations_to_process:
        logger.info(f'Processing quotation {quotation_to_process}')
        process_quotation.apply_async(
            args=(str(quotation_to_process.id),),
            queue="proposal_queue",
            routing_key="proposal",
        )


@shared_task
def check_pending_approvals():
    logger.info('TODO: Perform automatic digital accept')


@shared_task(bind=True, max_retries=3, default_retry_delay=10)
def process_quotation(self, quotation_id: str):
    try:
        quotation: Quotation = Quotation.objects.get(pk=quotation_id)
    except Quotation.DoesNotExist:
        logger.warning(f'Quotation with id {quotation_id} does not exist')
        return
    conf = BradescoConfig.objects.get()
    quotation.mark_as_processing()

    try:
        service = get_process_bradesco_quotation_service(
            get_driver(),
            conf.cnpj,
            conf.cpf,
            conf.password,
        )
        coverages = []
        if quotation.coverages:
            coverages = str(quotation.coverages).split(';')

        created_proposal = service.create_proposal(
            proposal=ProposalInfo(
                cpf=quotation.cpf,
                birth_date=quotation.birth_date,
                sex='M' if quotation.sex == 'M' else 'F',
                payment_frequency=quotation.payment_frequency,
                brokerage_percent=quotation.brokerage_percent,
                agency_percent=quotation.agency_percent,
                accidental_death_cents=quotation.accidental_death_cents,
                coverages=coverages,
            ),
            payment=PaymentInfo(
                bank_agency=quotation.bank_agency,
                bank_account=quotation.bank_account,
            ),
            basic_info=BasicInfo(),
            address=AddressInfo(
                postal_code=quotation.postal_code,
                number=quotation.number,
            ),
            contact=ContactInfo(
                phone_number=quotation.phone_number,
                email=quotation.email
            )
        )

        quotation.proposal_number = created_proposal.proposal_number
        quotation.proposal_date = created_proposal.proposal_date
        quotation.person_name = created_proposal.person_name
        quotation.quotation = created_proposal.quotation

        quotation.mark_as_created_quotation()

    except (ValidationQuotationException, RuntimeProcessBradescoQuotationException) as ex:
        quotation.mark_as_error(ex.get_code(), ex.message, ex.screenshot_base_64)

    except (ProcessBradescoQuotationException, LoginBradescoException) as ex:
        logger.exception(f'Error processing quotation {quotation.id}: {str(ex)}')
        quotation.mark_as_error(ex.__class__.__name__, str(ex), ex.screenshot_base_64)
        _handle_failure(self, quotation, ex)
    except (RuntimeError, Exception) as ex:
        quotation.mark_as_error(ex.__class__.__name__, str(ex), get_driver().screenshot())


@shared_task(bind=True, max_retries=3, default_retry_delay=10)
def accept_quotation(self, quotation_id: str):
    try:
        quotation = Quotation.objects.get(pk=quotation_id)
        if quotation.status != Status.CREATED_QUOTATION:
            logger.warning(f'Quotation with id {quotation_id} is with invalid status: {quotation.status}')
            return
    except Quotation.DoesNotExist:
        logger.warning(f'Quotation with id {quotation_id} does not exist')
        return

    driver: CustomWebDriver | None = None
    try:
        with _create_driver() as driver:
            service = get_digital_accept_service(
                driver
            )

            service.start_digital_accept(
                cpf=quotation.cpf,
                birthdate=quotation.birth_date,
                sex='M' if quotation.sex == 'M' else 'F'
            )

            quotation.mark_as_waiting_for_code()
            until = datetime.datetime.now() + datetime.timedelta(minutes=5)
            while datetime.datetime.now() < until:
                logger.info(f"Waiting for quotation code ID={quotation.id} CODE={quotation.accept_code}")
                quotation = Quotation.objects.get(pk=quotation_id)
                if quotation.has_code():
                    break
                time.sleep(1)

            if not quotation.has_code():
                quotation.mark_as_error(
                    error_code='expired', error_details='Código expirado',
                    error_screenshot=driver.screenshot()
                )
                return

            service.finish_digital_accept(
                quotation.accept_code
            )

            quotation.mark_as_accepted()

    except (RuntimeError, Exception) as ex:
        quotation.mark_as_error(ex.__class__.__name__, str(ex), driver.screenshot())
        _handle_failure(self, quotation, ex)
    finally:
        if driver:
            driver.quit()


def _handle_failure(task, quotation, ex):
    retries = getattr(task.request, "retries", 0)
    logger.info(f"process_quotation: retries={retries} max_retries={task.max_retries} for {quotation.cpf}")

    if retries >= task.max_retries:
        if isinstance(ex, ProcessBradescoQuotationException) or isinstance(ex, LoginBradescoException):
            quotation.mark_as_error(ex.get_code(), ex.message, ex.screenshot_base_64)
        else:
            quotation.mark_as_error(ex.__class__.__name__, str(ex), ex.screenshot_base_64)
        logger.error(f"quotation {quotation.cpf} failed after {task.max_retries} attempts: {ex}")
        return

    try:
        task.retry(exc=ex, countdown=DELAY_RETRY)
    except task.MaxRetriesExceededError:
        quotation.mark_as_error('max_retries')
        logger.error(
            f"quotation {quotation.cpf} failed after {task.max_retries} attempts (MaxRetriesExceededError): {ex}")
        return
