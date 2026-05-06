import time

from selenium.common import StaleElementReferenceException, TimeoutException, ElementClickInterceptedException, \
    WebDriverException
from selenium.webdriver.common.by import By
from selenium.webdriver.support.select import Select

from core.lib.process_bradesco_quotation.exceptions import NoItemsForSearchException, QuotationNotUpdatableException, \
    ValidationQuotationException
from core.lib.process_bradesco_quotation.models import *
from core.lib.process_bradesco_quotation.page import ProcessBradescoQuotationPage
from core.lib.utils import format_cpf, only_digits, format_currency_cents, format_height, format_postal_code, \
    format_phone_number
from core.lib.webdriver.action import Action
from core.lib.webdriver.driver import new_driver

logger = logging.getLogger(__name__)

NO_ITEMS = 'não há itens'
COVERAGE_VALUE = 20618000
EXPECTED_AWARD_VALUE = '59,90'


@dataclasses.dataclass(frozen=True)
class ProcessBradescoQuotationAction(Action[ProcessBradescoQuotationPage]):

    def click_new_quotation(self):
        logger.info('Clicking new quotation page')
        self.driver().safe_click(self.page.new_quotation)
        logger.info('New quotation was clicked')
        self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 2)
        self.switch_to_iframe()
        return self

    def switch_to_iframe(self):
        logger.info('Switching to iframe')
        self.driver().switch_to.frame(self.page.quotation_iframe())
        logger.info('Switched to iframe')
        return self

    def close_last_tab(self):
        self.switch_to_main()
        self._wait_spinner()

        if len(self.page.all_tabs()) > 1:
            try:
                last_iframe = self.page.last_iframe_tab_close_button()
                if last_iframe:
                    last_iframe.click()
                    self._wait_spinner()
            except TimeoutException:
                raise

    def select_quotation_by_cpf(self, cpf: str):
        self.driver().safe_click(self.page.advanced_search)

        rows_number = len(self.page.table_quotations().find_elements(By.TAG_NAME, 'tr'))

        expected_select_value = 'CPF'
        self.driver().select_and_wait(
            self.page.advanced_search_document_type_select,
            expected_select_value,
        )

        self.page.advanced_search_document_number().send_keys(cpf)
        self.driver().safe_click(self.page.advanced_search_button)

        self.driver().wait_condition(
            lambda d: len(self.page.table_quotations().find_elements(By.TAG_NAME, 'tr')) != rows_number,
        )

        first_td = self.page.table_quotations().find_elements(By.TAG_NAME, 'tr')[1].find_element(By.TAG_NAME, 'td')
        if first_td.text == NO_ITEMS:
            raise NoItemsForSearchException(cpf, self.driver().screenshot())

        first_td.find_element(By.TAG_NAME, 'i').click()
        try:
            self.driver().safe_click(self.page.update_quotation)
        except TimeoutException:
            raise QuotationNotUpdatableException(cpf, self.driver().screenshot())
        self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 2)
        self.switch_to_iframe()

        close_session = self.page.close_session()
        if close_session:
            close_session.click()
            self.close_last_tab()
            first_td.find_element(By.TAG_NAME, 'i').click()
            self.driver().safe_click(self.page.update_quotation)
            self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 2)
            self.switch_to_iframe()

        return self

    def view_proposal(self):
        self.driver().safe_click(self.page.view_proposal)
        self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 2)
        self.switch_to_iframe()

    def switch_to_main(self):
        logger.info('Switching to iframe')
        self.driver().switch_to.default_content()
        logger.info('Switched to iframe')
        return self

    def put_cpf(self, cpf):
        logger.info(f'Putting CPF {cpf}')
        self.driver().send_keys_delay(self.page.cpf_input, format_cpf(cpf))
        logger.info('CPF successfully putted')
        return self._wait_spinner()

    def put_birth_date(self, birth_date: datetime.date):
        formated = birth_date.strftime('%d/%m/%Y')
        logger.info(f'Putting birth date {formated}')
        self.driver().send_keys_delay(self.page.date_input, formated)
        logger.info('Birth date successfully putted')
        return self._wait_spinner()

    def select_sex(self, is_male: bool = True):
        logger.info('Selecting sex')
        expected_select_value = 'MASCULINO' if is_male else 'FEMININO'
        self.driver().select_and_wait(
            self.page.sex_select,
            expected_select_value,
        )
        logger.info('Sex selected successfully')
        return self._wait_spinner()

    def verify_errors(self):
        logger.info('Verifying errors')
        if self.page.errors():
            raise ValidationQuotationException(self.page.errors().text, self.driver().screenshot())
        return self

    def get_full_name(self):
        return self.page.full_name_input().get_attribute('value')

    def put_branch_office(self, val):
        self.driver().send_keys_delay(
            self.page.branch_office_auto,
            val
        )
        for i in range(3):
            try:
                self.page.take_grid_content().find_elements(By.TAG_NAME, 'tr')[-1].click()
                break
            except StaleElementReferenceException:
                ...
        return self

    def click_confirm(self):
        for i in range(5):
            try:
                self.driver().safe_click(self.page.confirm_button)
            except StaleElementReferenceException:
                self.driver().wait(0.5)
        return self

    def select_sale_option(self, option: int = 1):
        logger.info('Selecting sale option')
        Select(self.page.sales_option_select()).select_by_index(option)
        logger.info('Sale option selected successfully')
        return self

    def click_individual_life(self):
        self.driver().safe_click(self.page.individual_life_button)
        return self

    def click_bradesco_life_product(self):
        p = self.page.bradesco_life_product()
        self.driver().scroll_to(p)
        p.click()

        self.switch_to_main()
        self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 3)
        self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 2, timeout=30)
        self.switch_to_current_new_quotation_iframe()

        def _is_in_coverage_tab(d):
            try:
                tb = d.find_by_id(self.page.ID_CURRENT_TAB)
                return tb and tb.text is not None
            except WebDriverException:
                return False

        self.page.driver.wait_condition(_is_in_coverage_tab, timeout=20)
        return self

    def switch_to_current_new_quotation_iframe(self):
        logger.info('Switching to new quotation iframe')
        self.driver().wait_dom_ready()
        self.driver().switch_to.frame(self.page.current_new_quotation_iframe())
        logger.info('Switched to iframe')
        return self

    def select_payment_frequency(self, is_monthly: bool = True):
        if self.page.current_tab().text != 'Coberturas':
            return self
        logger.info('Selecting payment frequency')
        expected_select_value = '1' if is_monthly else '2'

        self.driver().select_and_wait(
            self.page.payment_frequency_select,
            expected_select_value,
        )
        logger.info('Payment frequency selected successfully')
        return self

    def select_agency_percent(self, percent: AgencyPercent = '150,00'):
        if self.page.current_tab().text != 'Coberturas':
            return self
        logger.info(f'Selecting agency percent with {percent}')
        expected_select_value = percent
        self.driver().select_and_wait(
            self.page.agency_percent_select,
            expected_select_value,
            select_fn=lambda s: s.select_by_visible_text(percent)
        )
        logger.info('Agency percent selected successfully')
        return self._wait_spinner()

    def select_brokerage_percent(self, percent: BrokeragePercent = '50,00'):
        if self.page.current_tab().text != 'Coberturas':
            return self
        logger.info(f'Selecting brokerage percent with {percent}')
        expected_select_value = percent
        self.driver().select_and_wait(
            self.page.brokerage_percent_select,
            expected_select_value,
            select_fn=lambda s: s.select_by_visible_text(percent)
        )

        logger.info('Brokerage percent selected successfully')
        try:
            self.driver().wait_condition(lambda d: self.page.award_value().get_attribute('value') == '0')
        except TimeoutException:
            ...
        try:
            self.driver().wait_condition(lambda d: self.page.award_value().get_attribute('value') == '0,00')
        except TimeoutException:
            ...
        return self

    def _wait_spinner(self):
        try:
            self.driver().wait_visibility(By.ID, self.page.LOADING, timeout=10)
        except TimeoutException:
            ...
        try:
            self.driver().wait_invisibility(By.ID, self.page.LOADING, timeout=10)
        except TimeoutException:
            ...

        try:
            self.driver().wait_invisibility(By.ID, self.page.MASK, timeout=10)
        except TimeoutException:
            ...
        return self

    def _death_coverage_award_value(self) -> str:
        return self.page.accidental_death_coverage().find_elements(
            By.TAG_NAME, 'td'
        )[9].text

    def add_accidental_death_coverage(
            self,
            coverage_value_cents: int = COVERAGE_VALUE,
    ):
        if self.page.current_tab().text != 'Coberturas':
            return self
        if (
                self._death_coverage_award_value() != '' and
                self._death_coverage_award_value() != '0,00'
        ):
            return self
        logger.info('Putting coverages')

        td = self.page.accidental_death_coverage().find_elements(By.TAG_NAME, 'td')[0]
        self.driver().scroll_to(td)
        td.find_elements(
            By.TAG_NAME, 'input'
        )[-1].click()

        self._wait_spinner()

        input_fn = lambda: self.page.accidental_death_coverage().find_elements(
            By.TAG_NAME, 'td'
        )[6].find_element(
            By.TAG_NAME, 'input'
        )

        self.driver().scroll_to(input_fn())

        expect_value = format_currency_cents(coverage_value_cents)

        def _input_is_interactable():
            try:
                input_val = input_fn()
                return input_val.is_displayed() and input_val.is_enabled()
            except StaleElementReferenceException:
                return False

        def _input_is_value():
            try:
                input_val = input_fn()
                return input_val.get_attribute('value') == expect_value
            except StaleElementReferenceException:
                return False

        self.driver().wait_condition(lambda d: _input_is_interactable())

        input_fn().clear()
        input_fn().send_keys(coverage_value_cents)

        self.driver().wait_condition(lambda d: _input_is_value())

        self.page.accidental_death_coverage().find_elements(By.TAG_NAME, 'td')[1].click()

        self.driver().wait_condition(lambda d: (
                self._death_coverage_award_value() != '' and
                self._death_coverage_award_value() != '0,00'
        ), timeout=15)

        return self

    def add_services(self, coverages: List[str]):
        if self.page.current_tab().text != 'Coberturas':
            return self
        expected_award_value = int(only_digits(self._death_coverage_award_value()))

        for coverage in coverages:
            expected_award_value = self._add_service(coverage, expected_award_value)

        return self

    def _add_service(
            self, service_name, expected_award_value,
    ):
        logger.info(f'Putting service {service_name}')
        award_value_as_cents = int(only_digits(self.page.award_value().get_attribute('value')) or '0')
        value_as_cents = int(
            only_digits(self.page.get_service(service_name).find_elements(By.TAG_NAME, 'td')[4].text) or '0'
        )
        if award_value_as_cents > expected_award_value:
            return expected_award_value + value_as_cents
        td = self.page.get_service(service_name).find_elements(By.TAG_NAME, 'td')[0]

        self.driver().scroll_to(td)

        td.find_elements(
            By.TAG_NAME, 'input'
        )[-1].click()

        self._wait_spinner()
        self.driver().scroll_to(self.page.award_value())
        self._wait_spinner()
        expected_value = award_value_as_cents + value_as_cents
        self.driver().wait_condition(
            lambda d: int(only_digits(self.page.award_value().get_attribute('value')) or '0') == expected_value
        )

        return expected_value

    def click_continue(self):
        logger.info('Clicking continue')
        self.driver().safe_click(self.page.continue_button)
        logger.info('Continue clicked')
        return self

    def wait_current_tab(self, tab):
        def _is_current_tab():
            try:
                return self.page.current_tab().text == tab
            except StaleElementReferenceException:
                return False

        self.verify_errors()
        self.driver().wait_condition(lambda d: _is_current_tab(), timeout=15)
        return self

    def click_account_debit(self):
        logger.info('Clicking account debit')
        self.driver().safe_click(self.page.account_debit_button)
        logger.info('account debit clicked')
        self._wait_spinner()
        return self

    def select_bank(self, bank_code='237'):
        logger.info(f'Selecting bank {bank_code}')
        expected_select_value = bank_code
        self.driver().select_and_wait(
            self.page.bank_select,
            expected_select_value,
        )
        logger.info(f'Bank {bank_code} selected')
        return self

    def put_agency(self, agency):
        logger.info(f'Putting agency {agency}')
        self.driver().send_keys_delay(self.page.agency, agency)
        self.driver().wait_condition(lambda d: self.page.agency().get_attribute('value') == agency)
        logger.info(f'Agency {agency} putted')
        return self

    def put_account(self, account):
        logger.info(f'Putting account {account}')
        account_dig = account[0:len(account) - 1] + '-' + account[len(account) - 1]
        self.driver().send_keys_delay(self.page.account, account_dig)
        self.driver().wait_condition(lambda d: self.page.account().get_attribute('value') in [
            account_dig, account
        ])
        logger.info(f'Account {account} putted')
        return self

    def put_thirdy_party(self, cpf=None):
        if not cpf:
            return self
        self.driver().safe_click(self.page.third_party_account)
        self._wait_spinner()
        expected_select_value = 'CPF'
        self.driver().select_and_wait(
            self.page.third_party_cpf_cnpj_select,
            expected_select_value,
        )
        self.page.third_party_cpf_input().send_keys(format_cpf(cpf))
        return self

    def click_account_debit_other_installments(self):
        logger.info('Clicking account debit other installments')
        self.driver().safe_click(self.page.account_debit_button_other_installments)
        logger.info('Account debit other installments clicked')
        self._wait_spinner()
        return self

    def select_marital_status(self, status: MaritalStatus):
        expected_select_value = MARITAL_STATUS_MAP[status]
        self.driver().select_and_wait(
            self.page.marital_status_select,
            expected_select_value,
        )
        return self

    def select_occupation(self, occupation: str = '469'):
        expected_select_value = occupation
        self.driver().select_and_wait(
            self.page.occupation_select,
            expected_select_value,
        )
        return self

    def input_rent_value(self, rent_value_cents: int = 151800):
        expect_val = format_currency_cents(rent_value_cents)
        for i in range(3):
            try:
                self.page.rent_value()
                self.driver().send_keys_delay(self.page.rent_value, str(rent_value_cents))
                self.driver().wait_condition(lambda d: self.page.rent_value().get_attribute('value') == expect_val)
                break
            except WebDriverException:
                ...
        return self

    def input_height(self, height: int = 169):
        expect_val = format_height(height)
        self.driver().send_keys_delay(self.page.height, str(height))
        self.driver().wait_condition(lambda d: self.page.height().get_attribute('value') == expect_val)
        return self

    def input_weight(self, weight: int = 85):
        self.driver().send_keys_delay(self.page.weight, str(weight))
        self.driver().wait_condition(lambda d: self.page.weight().get_attribute('value') == str(weight))
        return self

    def input_postal_code(self, postal_code: str):
        expect_val = format_postal_code(postal_code)
        self.driver().send_keys_delay(self.page.postal_code, str(postal_code))
        self.driver().wait_condition(lambda d: self.page.postal_code().get_attribute('value') == str(expect_val))

        last_city = self.page.city().get_attribute('value')

        try:
            self.driver().safe_click(self.page.current_tab)
        except ElementClickInterceptedException:
            self._wait_spinner()

        error = self.page.postal_code_error_text()
        if error:
            raise ValidationQuotationException(error, self.driver().screenshot())

        try:
            self.driver().wait_condition(lambda d: self.page.city().get_attribute('value') != last_city)
        except TimeoutException:
            error = self.page.postal_code_error_text()
            if error:
                raise ValidationQuotationException(error, self.driver().screenshot())
            raise

        return self

    @staticmethod
    def _determine_location_type(location: str):
        return '8' if location.startswith('AV') else '81'

    def input_location(self, location: str):
        if self.page.location_type().is_enabled():
            if not location:
                raise ValidationQuotationException('Logradouro não informado', self.driver().screenshot())
            expected_select_value = self._determine_location_type(location)
            self.driver().select_and_wait(
                self.page.location_type,
                expected_select_value,
            )
            self.driver().send_keys_delay(self.page.location, location)
        return self

    def input_number(self, number: str):
        self.driver().send_keys_delay(self.page.number, number)
        return self

    def input_neighborhood(self, neighborhood: str):
        if self.page.neighborhood().is_enabled():
            self.driver().send_keys_delay(self.page.neighborhood, neighborhood)
        return self

    def input_complement(self, complement: str | None = None):
        if complement:
            self.driver().send_keys_delay(self.page.complement, complement)
        return self

    def input_phone(self, phone: str):
        ddd, phone_number = phone[0:2], phone[2:]
        if len(phone_number) == 8:
            phone_number = '9' + phone_number
        expected_select_value = 'Celular'
        self.driver().select_and_wait(
            self.page.phone_type,
            expected_select_value,
        )
        self.driver().send_keys_delay(self.page.phone_ddd, ddd)
        self.driver().send_keys_delay(self.page.phone_number, phone_number)

        expect_val = format_phone_number(phone_number)
        self.driver().wait_condition(lambda d: self.page.phone_number().get_attribute('value') == str(expect_val))
        return self

    def input_email(self, email: str):
        if email:
            self.driver().send_keys_delay(self.page.email, email)
            self.driver().send_keys_delay(self.page.confirm_email, email)
        return self

    def without_other_insurance(self):
        self.driver().safe_click(self.page.other_insurances_no)
        self._wait_spinner()
        return self

    def without_extreme_sports(self):
        self.driver().safe_click(self.page.extreme_sports_no)
        return self

    def no_ppe(self):
        self.driver().safe_click(self.page.ppe_no)
        return self

    def confirm_transaction_authorization(self):
        self.driver().safe_click(self.page.transactional_authorization)
        return self

    def deny_away_occupation(self):
        self.driver().safe_click(self.page.away_occupation_no)
        return self

    def deny_alcohol(self):
        self.driver().safe_click(self.page.no_alcohol)
        return self

    def deny_drugs(self):
        self.driver().safe_click(self.page.no_drugs)
        return self

    def hire_proposal(self):
        self.driver().safe_click(self.page.hire_proposal)
        return self._wait_spinner()

    def hire(self):
        self.driver().safe_click(self.page.hire)
        return self._wait_spinner()

    def extract_proposal_info(self):
        harness_content_list = self.page.harness_content().text.split('\n')
        return FinishedProposalInfo.of(harness_content_list)

    def extract_view_proposal_info(self):
        self.driver().safe_click(self.page.person_data)

        def get_harness_content_list():
            return self.page.harness_content().text.split('\n')

        self.driver().wait_condition(lambda d: 'Número do Documento' in get_harness_content_list())

        return FinishedProposalInfo.of(get_harness_content_list())

    def finish(self):
        self.driver().safe_click(self.page.finish)
        self.switch_to_main()
        self.driver().wait_condition(lambda d: len(self.page.all_tabs()) == 1)


def main():
    with new_driver(
            headless=False,
            base_folder='/home/artur/Documents/Projects/Python/bradesco-insurance/webdriver/'
    ) as driver:
        url = (
            'https://wwwn.bradescoseguros.com.br/ppbs-seguros/sso2/app/PIS/KTMtEro-zxp_KITdfpHdhQ*/!STANDARD?AG=PIS:Broker&ramo=VIDA&crypt=CEAC015D793336996EACEA9C6CE0737413FD7066056103586BB06BB52C7289686BED83A5458FFF11CF9895C214B0276DA5A33D2146DCB7745EA5E9C37B1E914B55E041E32F074B6C73D3EC2D37C487D0-8F1CB03F127E418432B20724CAF91D45'
        )
        pg = ProcessBradescoQuotationPage(driver, url=url)
        ac = ProcessBradescoQuotationAction(page=pg)

        # (ac
        #  .click_new_quotation()
        #  .switch_to_iframe()
        #  .put_cpf('05213730345')
        #  .put_birth_date(datetime.date(2002, 3, 11))
        #  .select_sex(True)
        #  .verify_errors())
        #
        # print(ac.get_full_name())

        (ac
         # .put_branch_office('TATUAPE MERCADO')
         # .click_confirm()
         # .select_sale_option()
         # .click_individual_life()
         # .click_bradesco_life_product()
         # .switch_to_main()
         # .()
         .select_quotation_by_cpf('05213730345')
         .switch_to_iframe()
         # .select_payment_frequency()
         # .select_agency_percent()
         # .select_brokerage_percent()
         # .add_accidental_death_coverage()
         # .add_services()
         # .click_continue()
         .click_account_debit()
         .select_bank()
         .put_agency('1234')
         .put_account('0123456789')
         )

        time.sleep(10)


if __name__ == '__main__':
    main()
