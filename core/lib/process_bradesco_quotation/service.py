import dataclasses
import datetime
import logging
import os
import traceback

from selenium.common import TimeoutException, WebDriverException

from core.lib.life_iframe_quotation.action import LifeIframeQuotationAction
from core.lib.life_iframe_quotation.page import LifeIframeQuotationPage
from core.lib.login_bradesco_quotation.exceptions import LoginBradescoException
from core.lib.login_bradesco_quotation.service import get_login_bradesco_service
from core.lib.process_bradesco_quotation.action import ProcessBradescoQuotationAction
from core.lib.process_bradesco_quotation.constants import HOME_URL
from core.lib.process_bradesco_quotation.exceptions import NoItemsForSearchException, ErrorPageException, \
    QuotationNotUpdatableException, ProcessBradescoQuotationException, RuntimeProcessBradescoQuotationException
from core.lib.process_bradesco_quotation.models import BasicInfo, AddressInfo, ContactInfo, ProposalInfo, PaymentInfo, \
    FinishedProposalInfo
from core.lib.process_bradesco_quotation.page import ProcessBradescoQuotationPage
from core.lib.webdriver.driver import new_driver
from core.lib.webdriver.service import Service

log = logging.getLogger('ProcessBradescoQuotationService')
logging.getLogger().setLevel(logging.INFO)


@dataclasses.dataclass(frozen=True)
class ProcessBradescoQuotationService(Service[ProcessBradescoQuotationAction]):
    cnpj: str
    cpf: str
    password: str

    def _is_logged_in(self) -> bool:
        return not self.action.driver().current_url.startswith('https://login.bradescoseguros.com.br')

    def _is_error_page(self) -> bool:
        return self.action.driver().title == 'Status Page'

    def _is_in_quotations_iframe(self) -> bool:
        return self.action.driver().title == 'Bradesco Broker Harness'

    def _assert_is_logged_in(self) -> None:
        if not self._is_logged_in() or self._is_error_page():
            get_login_bradesco_service(self.action.driver()).login(self.cnpj, self.cpf, self.password)

    def _assert_is_in_quotations_iframe(self) -> None:
        if not self._is_in_quotations_iframe():
            url = LifeIframeQuotationAction(
                page=LifeIframeQuotationPage(driver=self.action.driver(), url=HOME_URL, skip_load=True)
            ).get_iframe_src()
            log.info(f'new url: {url}')
            self.action.driver().new_tab()
            self.action.driver().get(url)

    def _assert_is_not_error_page(self) -> None:
        if self._is_error_page():
            raise ErrorPageException(self.action.driver().screenshot())

    def _edit_or_create_new_quotation(self, cpf: str) -> None:
        self.action.close_last_tab()
        self.action.click_new_quotation()

    def refresh_page(self):
        self.action.driver().refresh()
        self.action.driver().wait_dom_ready()

    def _add_start_data(self, cpf, birth_date, sex):
        try:
            if len(self.action.page.active_tabs()):
                return
        except TimeoutException:
            ...

        (self.action
         .put_cpf(cpf)
         .put_birth_date(birth_date)
         .select_sex(sex == 'M')
         .verify_errors()
         .put_branch_office('TATUAPE MERCADO')
         .click_confirm()
         .select_sale_option()
         .click_individual_life()
         .click_bradesco_life_product()
         )

    def _add_coverage_data(self, info: ProposalInfo):
        if self.action.page.current_tab().text != 'Coberturas':
            return
        (self.action
         .select_payment_frequency(info.payment_frequency == 'M')
         .select_agency_percent(info.agency_percent)
         .select_brokerage_percent(info.brokerage_percent)
         .add_accidental_death_coverage(info.accidental_death_cents)
         .add_services(info.coverages)
         .click_continue()
         .wait_current_tab('Pagamento')
         )

    def _add_payment_data(self, bank_agency, bank_account, third_party_cpf=None):
        if self.action.page.current_tab().text != 'Pagamento':
            return
        (self
         .action
         .click_account_debit()
         .put_agency(bank_agency)
         .put_account(bank_account)
         .select_bank()
         .put_thirdy_party(third_party_cpf)
         .click_account_debit_other_installments()
         .click_continue()
         .wait_current_tab('Remuneração')
         )

    def _confirm_remuneration(self):
        if self.action.page.current_tab().text != 'Remuneração':
            return
        (self.action
         .click_continue()
         .wait_current_tab('Beneficiário'))

    def _confirm_beneficiary(self):
        if self.action.page.current_tab().text != 'Beneficiário':
            return
        (self.action
         .click_continue()
         .wait_current_tab('Dados Adicionais'))

    def _add_additional_info(
            self,
            basic_info: BasicInfo,
            address: AddressInfo,
            contact: ContactInfo,
    ):
        if self.action.page.current_tab().text != 'Dados Adicionais':
            return

        (self.action
         .select_marital_status(basic_info.marital_status)
         .select_occupation(basic_info.occupation_id)
         .input_rent_value(basic_info.rent_value_cents)
         .input_height(basic_info.height)
         .input_weight(basic_info.weight)
         .input_postal_code(address.postal_code)
         .input_location(address.location)
         .input_neighborhood(address.neighborhood)
         .input_number(address.number)
         .input_complement(address.complement)
         .input_phone(contact.phone_number)
         .input_email(contact.email)
         .without_other_insurance()
         .without_extreme_sports()
         .no_ppe()
         .confirm_transaction_authorization()
         .click_continue()
         .wait_current_tab('Questionário')
         )

    def _add_questionary_info(
            self,
    ):
        if self.action.page.current_tab().text != 'Questionário':
            return

        (self.action
         .deny_away_occupation()
         .deny_alcohol()
         .deny_drugs()
         .hire_proposal()
         .hire()
         )

    def _extract_proposal_info(self):
        return self.action.extract_proposal_info()

    def _extract_view_proposal_info(self):
        return self.action.extract_view_proposal_info()

    def finish(self):
        self.action.finish()

    def create_proposal(
            self,
            proposal: ProposalInfo,
            payment: PaymentInfo,
            basic_info: BasicInfo,
            address: AddressInfo,
            contact: ContactInfo,
    ) -> FinishedProposalInfo:
        try:
            self._assert_is_logged_in()
            self._assert_is_not_error_page()
            self._assert_is_in_quotations_iframe()
            self._edit_or_create_new_quotation(proposal.cpf)
            self._add_start_data(
                cpf=proposal.cpf,
                birth_date=proposal.birth_date,
                sex=proposal.sex,
            )
            self._add_coverage_data(proposal)
            self._add_payment_data(
                bank_agency=payment.bank_agency,
                bank_account=payment.bank_account,
                third_party_cpf=payment.third_party_cpf
            )
            self._confirm_remuneration()
            self._confirm_beneficiary()
            self._add_additional_info(
                basic_info=basic_info,
                address=address,
                contact=contact,
            )
            self._add_questionary_info()
            proposal_info = self._extract_proposal_info()
            self.finish()
            return proposal_info
        except QuotationNotUpdatableException:
            self.action.view_proposal()
            proposal_info = self._extract_view_proposal_info()
            self.action.close_last_tab()
            return proposal_info
        except LoginBradescoException:
            raise
        except ErrorPageException:
            raise
        except ProcessBradescoQuotationException as ex:
            traceback.print_exc()
            self.action.close_last_tab()
            raise ex
        except WebDriverException as ex:
            screenshot = self.action.driver().screenshot()
            traceback.print_exc()
            self.action.close_last_tab()
            raise ProcessBradescoQuotationException(ex.__class__.__name__, screenshot, ex.__class__.__name__)
        except (RuntimeError, Exception) as ex:
            screenshot = self.action.driver().screenshot()
            traceback.print_exc()
            self.action.close_last_tab()
            raise RuntimeProcessBradescoQuotationException(ex.__class__.__name__, screenshot, ex.__class__.__name__)
        finally:
            self.action.driver().close_tab()


def get_process_bradesco_quotation_service(driver, cnpj, cpf, password, url=None):
    return ProcessBradescoQuotationService(
        action=ProcessBradescoQuotationAction(
            page=ProcessBradescoQuotationPage(
                driver=driver,
                url=url if url else HOME_URL,
            )
        ),
        cnpj=cnpj,
        cpf=cpf,
        password=password
    )


if __name__ == '__main__':
    with new_driver(
            headless=False,
            base_folder='/home/artur/Documents/Projects/Python/bradesco-insurance/webdriver/'
    ) as d:
        service = get_process_bradesco_quotation_service(
            d,
            os.getenv('CNPJ'),
            os.getenv('CPF'),
            os.getenv('PASSWORD'),
            url='https://wwwn.bradescoseguros.com.br/ppbs-seguros/sso2/app/PIS/KTMtEro-zxp_KITdfpHdhQ*/!STANDARD?AG=PIS:Broker&ramo=VIDA&crypt=CEAC015D793336996EACEA9C6CE07374F55F63BE0D6109A582845CE192F3F71C1AB7587E53C6A6D36A436121377378C127D5F31D0CF9DC6B61209A695669229E1BBD59113C4125C943114B5F7D0B2CE31BEA2A837D1B3665BCDF193AFA048F69ED69A79ACDA3A42D532D17F224C4971C-8F1CB03F127E418432B20724CAF91D45'
        )

        service.create_proposal(
            proposal=ProposalInfo(
                cpf='85501476304',
                birth_date=datetime.date(1954, 3, 12),
                sex='F',
                agency_percent='0,00',
                brokerage_percent='20,00',
                payment_frequency='Y',
                accidental_death_cents=5000000,
            ),
            payment=PaymentInfo(
                bank_agency='0722',
                bank_account='6023266',
            ),
            basic_info=BasicInfo(),
            address=AddressInfo(
                postal_code='63800970',
                number='55',
            ),
            contact=ContactInfo(
                phone_number='88992515965',
                email='maria@gmail.com'
            )
        )
