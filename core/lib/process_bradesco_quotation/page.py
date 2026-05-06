import dataclasses
from typing import ClassVar

from selenium.common import WebDriverException, TimeoutException
from selenium.webdriver.common.by import By

from core.lib.process_bradesco_quotation.constants import HOME_URL
from core.lib.webdriver.page import Page


@dataclasses.dataclass(frozen=True)
class ProcessBradescoQuotationPage(Page):
    url: str = dataclasses.field(
        default=HOME_URL
    )
    XPATH_NEW_QUOTATION: ClassVar[str] = dataclasses.field(default="//button[text()='Nova Cotação']")
    NAME_QUOTATION_IFRAME: ClassVar[str] = dataclasses.field(default='PegaGadget0Ifr')
    ID_CPF_INPUT: ClassVar[str] = dataclasses.field(default='c2c06064')
    ID_DATE_INPUT: ClassVar[str] = dataclasses.field(default='7c3e4f4a')
    ID_SEX_SELECT: ClassVar[str] = dataclasses.field(default='d900f76c')
    ID_FULL_NAME_INPUT: ClassVar[str] = dataclasses.field(default='6706db6b')
    ID_BRANCH_OFFICE_AUTO: ClassVar[str] = dataclasses.field(default='8ebc7219')
    ID_TAKE_GRID_CONTENT: ClassVar[str] = dataclasses.field(default='PEGA_GRID_CONTENT')
    XPATH_CONFIRM_BUTTON: ClassVar[str] = dataclasses.field(default="//button[text()='Confirmar']")
    ID_SALES_OPTION_SELECT: ClassVar[str] = dataclasses.field(default="d5154ea5")
    XPATH_INDIVIDUAL_LIFE_BUTTON: ClassVar[str] = dataclasses.field(default="//button[text()='Vida Individual']")
    CLASS_NAME_PRODUCT_BRADESCO_DIV: ClassVar[str] = dataclasses.field(default='oflowDivM')
    XPATH_PRODUCT_BRADESCO_LIFE_ANCHOR: ClassVar[str] = dataclasses.field(
        default="//a[text()='Vida Viva Bradesco - Canal Corretor']"
    )

    ID_CURRENT_TAB: ClassVar[str] = dataclasses.field(
        default='current'
    )

    NAME_ADVANCED_SEARCH: ClassVar[str] = dataclasses.field(default='SearchCriteria_pyDisplayHarness_15')
    NAME_DOCUMENT_TYPE_SELECT: ClassVar[str] = dataclasses.field(default='$PpyDisplayHarness$pDocumentType')
    NAME_DOCUMENT_NUMBER_INPUT: ClassVar[str] = dataclasses.field(default='$PpyDisplayHarness$pDocumentNumber')
    NAME_SEARCH: ClassVar[str] = dataclasses.field(default='SearchCriteria_pyDisplayHarness_45')
    XPATH_UPDATE_QUOTATION: ClassVar[str] = dataclasses.field(default="//span[text()='Alterar Cotação']")
    XPATH_VIEW_PROPOSAL: ClassVar[str] = dataclasses.field(default="//span[text()='Visualizar Proposta']")

    XPATH_CLOSE_SESSION: ClassVar[str] = dataclasses.field(
        default="//*[text()='Encerra outra sessão para liberar o bloqueio']"
    )

    ID_CURRENT_NEW_QUOTATION_IFRAME: ClassVar[str] = dataclasses.field(default='PegaGadget1Ifr')
    ID_AWARD_VALUE: ClassVar[str] = dataclasses.field(default='cf5c7d65')
    ID_PAYMENT_FREQUENCY: ClassVar[str] = dataclasses.field(default='4cee9f2d')
    ID_AGENCY_PERCENT: ClassVar[str] = dataclasses.field(default='cd895812')
    ID_BROKERAGE_PERCENT: ClassVar[str] = dataclasses.field(default='dd66677a')

    XPATH_CONTINUE_BUTTON: ClassVar[str] = dataclasses.field(default="//button[text()='Continuar']")

    LOADING: ClassVar[str] = dataclasses.field(default='pega_ui_load')
    MASK: ClassVar[str] = dataclasses.field(default='pega_ui_mask')
    ID_TABLE: ClassVar[str] = dataclasses.field(default='bodyTbl_right')

    ID_SCREEN_FLOW_TABS: ClassVar[str] = dataclasses.field(default='ScreenFlowTabs')

    XPATH_ACCOUNT_DEBIT_BUTTON: ClassVar[str] = dataclasses.field(
        default="//button[text()='Débito em Conta']"
    )

    ID_BANK_SELECT: ClassVar[str] = dataclasses.field(
        default="5d1ceb17"
    )
    ID_AGENCY_INPUT: ClassVar[str] = dataclasses.field(
        default="8c5af346"
    )
    ID_ACCOUNT_INPUT: ClassVar[str] = dataclasses.field(
        default="ba5dab15"
    )
    ID_THIRD_PARTY_ACCOUNT_CHECKBOX: ClassVar[str] = dataclasses.field(
        default="a7fd5be1"
    )
    ID_THIRD_PARTY_CPF_CNPJ_SELECT: ClassVar[str] = dataclasses.field(
        default="47c4351a"
    )
    ID_THIRD_PARTY_CPF_INPUT: ClassVar[str] = dataclasses.field(
        default="c58b2304"
    )
    ID_MARITAL_STATUS_SELECT: ClassVar[str] = dataclasses.field(
        default='3893b9da'
    )
    ID_OCCUPATION_SELECT: ClassVar[str] = dataclasses.field(
        default='14333550'
    )
    ID_RENT_VALUE_INPUT: ClassVar[str] = dataclasses.field(
        default='95d9fad0'
    )
    ID_HEIGHT_INPUT: ClassVar[str] = dataclasses.field(
        default='5f3c7d0f'
    )
    ID_WEIGHT_INPUT: ClassVar[str] = dataclasses.field(
        default='adbccd41'
    )
    ID_ADDRESS_LABEL: ClassVar[str] = dataclasses.field(
        default='headerlabel5566'
    )
    ID_POSTAL_CODE_INPUT: ClassVar[str] = dataclasses.field(
        default='253fc8ee'
    )
    ID_POSTAL_CODE_ERROR: ClassVar[str] = dataclasses.field(
        default='$PpyWorkPage$pApplicationPage$pPolicyData$pProposedInsured$l1$pAddNewAddress$pZipCodeError'
    )
    ID_LOCATION_TYPE_SELECT: ClassVar[str] = dataclasses.field(
        default='b2ece0cb'
    )
    ID_LOCATION_INPUT: ClassVar[str] = dataclasses.field(
        default='dd4f0993'
    )
    ID_NUMBER_INPUT: ClassVar[str] = dataclasses.field(
        default='41f8f2f6'
    )
    ID_COMPLEMENT_INPUT: ClassVar[str] = dataclasses.field(
        default='0b6f2a91'
    )
    ID_NEIGHBORHOOD_INPUT: ClassVar[str] = dataclasses.field(
        default='7a662afb'
    )
    ID_CITY_INPUT: ClassVar[str] = dataclasses.field(
        default='96fa085f'
    )

    ID_PHONE_TYPE_SELECT: ClassVar[str] = dataclasses.field(
        default='27fe0184'
    )
    ID_PHONE_DDD_INPUT: ClassVar[str] = dataclasses.field(
        default='9d7061b6'
    )
    ID_PHONE_NUMBER_INPUT: ClassVar[str] = dataclasses.field(
        default='1e811a'
    )

    ID_EMAIL_INPUT: ClassVar[str] = dataclasses.field(
        default='6fa46993'
    )
    ID_CONFIRM_EMAIL_INPUT: ClassVar[str] = dataclasses.field(
        default='4d0bb7d6'
    )

    ID_YES_OTHER_INSURANCE_INPUT: ClassVar[str] = dataclasses.field(
        default='e35e853cTrue'
    )
    ID_NO_OTHER_INSURANCE_INPUT: ClassVar[str] = dataclasses.field(
        default='e35e853cFalse'
    )

    ID_YES_EXTREME_SPORTS_INPUT: ClassVar[str] = dataclasses.field(
        default='3c5d0524Sim'
    )
    ID_NO_EXTREME_SPORTS_INPUT: ClassVar[str] = dataclasses.field(
        default='3c5d0524Não'
    )

    ID_YES_PPE_INPUT: ClassVar[str] = dataclasses.field(
        default='65bf050cTrue'
    )
    ID_NO_PPE_INPUT: ClassVar[str] = dataclasses.field(
        default='65bf050cFalse'
    )

    ID_TRANSACTIONAL_AUTHORIZATION_INPUT: ClassVar[str] = dataclasses.field(
        default='eb87cc07'
    )

    ID_NO_AWAY_OCCUPATION: ClassVar[str] = dataclasses.field(default='cc3aa2c4Não')
    ID_NO_ALCOHOL: ClassVar[str] = dataclasses.field(default='4ec6131eNão')
    ID_NO_DRUGS: ClassVar[str] = dataclasses.field(default='679e0439Não')
    XPATH_HIRE_PROPOSAL_BUTTON: ClassVar[str] = dataclasses.field(default="//button[text()='Contratar Proposta']")
    XPATH_HIRE_BUTTON: ClassVar[str] = dataclasses.field(default="//button[text()='Contratar']")

    ID_HARNESS_CONTENT: ClassVar[str] = dataclasses.field(default='HARNESS_CONTENT')
    XPATH_FINISH_BUTTON: ClassVar[str] = dataclasses.field(default="//button[text()='Terminar']")

    XPATH_PERSON_DATA: ClassVar[str] = dataclasses.field(default="//div[text()='Dados do Proponente']")

    def new_quotation(self):
        el = self.driver.find_by_xpath(self.XPATH_NEW_QUOTATION)
        self.driver.scroll_to(el)
        return el

    def close_session(self):
        try:
            self.driver.wait_clickable_xpath(self.XPATH_CLOSE_SESSION, timeout=10)
            return self.driver.find_by_xpath(self.XPATH_CLOSE_SESSION, timeout=10)
        except TimeoutException:
            return None

    def tab_pagination(self):
        return self.driver.find_element(By.TAG_NAME, 'ul')

    def all_tabs(self):
        self.driver.wait_condition(
            lambda d: len(d.find_element(By.TAG_NAME, 'ul').find_elements(By.TAG_NAME, 'li')) >= 1
        )
        tabs = self.driver.find_element(By.TAG_NAME, 'ul').find_elements(By.TAG_NAME, 'li')
        return [x for x in tabs if x.get_attribute('role') == 'tab']

    def last_iframe_tab_close_button(self):
        tabs = self.all_tabs()
        if len(tabs) == 0:
            raise RuntimeError('no tabs open')
        if len(tabs) == 1:
            return None
        self.driver.wait_condition(
            lambda d: len(self.all_tabs()[-1].find_elements(By.TAG_NAME, 'td')) >= 1,
        )
        if len(self.all_tabs()) <= 1:
            return None
        return self.all_tabs()[-1].find_elements(By.TAG_NAME, 'td')[-1]

    def quotation_iframe(self):
        el = self.driver.find_by_name(self.NAME_QUOTATION_IFRAME)
        self.driver.scroll_to(el)
        return el

    def cpf_input(self):
        return self._move_and_find(self.ID_CPF_INPUT)

    def sex_select(self):
        return self._move_and_find(self.ID_SEX_SELECT)

    def date_input(self):
        return self._move_and_find(self.ID_DATE_INPUT)

    def errors(self):
        try:
            el = self.driver.find_by_class_name('pageErrorList', timeout=5)
            self.driver.scroll_to(el)
            return el
        except WebDriverException:
            return None

    def full_name_input(self):
        return self._move_and_find(self.ID_FULL_NAME_INPUT)

    def branch_office_auto(self):
        return self._move_and_find(self.ID_BRANCH_OFFICE_AUTO)

    def take_grid_content(self):
        return self._move_and_find(self.ID_TAKE_GRID_CONTENT)

    def confirm_button(self):
        self.driver.wait_clickable_xpath(self.XPATH_CONFIRM_BUTTON)
        el = self.driver.find_by_xpath(self.XPATH_CONFIRM_BUTTON)
        self.driver.scroll_to(el)
        return el

    def sales_option_select(self):
        return self._move_and_find(self.ID_SALES_OPTION_SELECT)

    def individual_life_button(self):
        self.driver.wait_clickable_xpath(self.XPATH_INDIVIDUAL_LIFE_BUTTON)
        el = self.driver.find_by_xpath(self.XPATH_INDIVIDUAL_LIFE_BUTTON)
        self.driver.scroll_to(el)
        return el

    def bradesco_life_product(self):
        self.driver.wait_clickable(By.CLASS_NAME, self.CLASS_NAME_PRODUCT_BRADESCO_DIV)
        el = self.driver.find_by_class_name(self.CLASS_NAME_PRODUCT_BRADESCO_DIV)
        self.driver.scroll_to(el)
        return el

    def advanced_search(self):
        el = self.driver.find_by_name(self.NAME_ADVANCED_SEARCH, timeout=15)
        self.driver.scroll_to(el)
        return el

    def advanced_search_document_type_select(self):
        self.driver.wait_clickable(By.NAME, self.NAME_DOCUMENT_TYPE_SELECT)
        el = self.driver.find_by_name(self.NAME_DOCUMENT_TYPE_SELECT)
        self.driver.scroll_to(el)
        return el

    def advanced_search_document_number(self):
        self.driver.wait_clickable(By.NAME, self.NAME_DOCUMENT_NUMBER_INPUT)
        el = self.driver.find_by_name(self.NAME_DOCUMENT_NUMBER_INPUT)
        self.driver.scroll_to(el)
        return el

    def advanced_search_button(self):
        self.driver.wait_clickable(By.NAME, self.NAME_SEARCH)
        el = self.driver.find_by_name(self.NAME_SEARCH)
        self.driver.scroll_to(el)
        return el

    def table_quotations(self):
        return self._move_and_find(self.ID_TABLE)

    def update_quotation(self):
        self.driver.wait_clickable_xpath(self.XPATH_UPDATE_QUOTATION)
        el = self.driver.find_by_xpath(self.XPATH_UPDATE_QUOTATION)
        self.driver.scroll_to(el)
        return el

    def view_proposal(self):
        self.driver.wait_clickable_xpath(self.XPATH_VIEW_PROPOSAL)
        el = self.driver.find_by_xpath(self.XPATH_VIEW_PROPOSAL)
        self.driver.scroll_to(el)
        return el

    def current_new_quotation_iframe(self):
        self.driver.wait_presence_id(self.ID_CURRENT_NEW_QUOTATION_IFRAME)
        return self._move_and_find(self.ID_CURRENT_NEW_QUOTATION_IFRAME)

    def payment_frequency_select(self):
        return self._move_and_find(self.ID_PAYMENT_FREQUENCY)

    def agency_percent_select(self):
        self.driver.wait_clickable_id(self.ID_AGENCY_PERCENT)
        return self._move_and_find(self.ID_AGENCY_PERCENT)

    def brokerage_percent_select(self):
        self.driver.wait_clickable_id(self.ID_BROKERAGE_PERCENT)
        return self._move_and_find(self.ID_BROKERAGE_PERCENT)

    def coverage_table(self):
        self.driver.wait_condition(
            lambda d: len(self.driver.find_elements(By.ID, self.ID_TABLE)) > 0, timeout=20
        )
        return self.driver.find_elements(By.ID, self.ID_TABLE)[0]

    @classmethod
    def _find_tb_body(cls, tb, attr_name):
        trows = tb.find_element(By.TAG_NAME, 'tbody').find_elements(By.TAG_NAME, 'tr')

        for row_no in range(1, len(trows)):
            row = trows[row_no]
            tds = row.find_elements(By.TAG_NAME, 'td')
            if tds[1].text.strip().lower() == attr_name.lower():
                return row

        raise RuntimeError(f'cannot find row for name {attr_name}')

    def get_coverage(self, coverage_name: str):
        return self._find_tb_body(self.coverage_table(), coverage_name)

    def accidental_death_coverage(self):
        return self.get_coverage('Morte Acidental')

    def services_table(self):
        return self.driver.find_elements(By.ID, self.ID_TABLE)[1]

    def get_service(self, service_name: str):
        return self._find_tb_body(self.services_table(), service_name)

    def award_value(self):
        return self._move_and_find(self.ID_AWARD_VALUE)

    def continue_button(self):
        el = self.driver.find_by_xpath(self.XPATH_CONTINUE_BUTTON)
        self.driver.scroll_to(el)
        return el

    def active_tabs(self):
        return [x for x in self.driver.find_by_id(self.ID_SCREEN_FLOW_TABS).find_elements(By.TAG_NAME, 'li')
                if x.is_displayed()]

    def current_tab(self):
        return next((x for x in self.active_tabs() if x.get_attribute('id') == 'current'))

    def current_tab_name(self):
        return self.current_tab().text

    def account_debit_button(self):
        el = self.driver.find_by_xpath(self.XPATH_ACCOUNT_DEBIT_BUTTON)
        self.driver.scroll_to(el)
        return el

    def account_debit_button_other_installments(self):
        el = self.driver.find_elements(By.XPATH, self.XPATH_ACCOUNT_DEBIT_BUTTON)
        self.driver.scroll_to(el[1])
        return el[1]

    def bank_select(self):
        return self._move_and_find(self.ID_BANK_SELECT)

    def account(self):
        return self._move_and_find(self.ID_ACCOUNT_INPUT)

    def agency(self):
        return self._move_and_find(self.ID_AGENCY_INPUT)

    def third_party_account(self):
        return self._move_and_find(self.ID_THIRD_PARTY_ACCOUNT_CHECKBOX)

    def third_party_cpf_cnpj_select(self):
        return self._move_and_find(self.ID_THIRD_PARTY_CPF_CNPJ_SELECT)

    def third_party_cpf_input(self):
        return self._move_and_find(self.ID_THIRD_PARTY_CPF_INPUT)

    def marital_status_select(self):
        return self._move_and_find(self.ID_MARITAL_STATUS_SELECT)

    def occupation_select(self):
        return self._move_and_find(self.ID_OCCUPATION_SELECT)

    def rent_value(self):
        return self._move_and_find(self.ID_RENT_VALUE_INPUT)

    def height(self):
        return self._move_and_find(self.ID_HEIGHT_INPUT)

    def weight(self):
        return self._move_and_find(self.ID_WEIGHT_INPUT)

    def addresss_label(self):
        return self._move_and_find(self.ID_POSTAL_CODE_INPUT)

    def postal_code(self):
        return self._move_and_find(self.ID_POSTAL_CODE_INPUT)

    def postal_code_error_text(self):
        try:
            return self.driver.find_by_id(self.ID_POSTAL_CODE_ERROR, timeout=2).text
        except (WebDriverException, Exception):
            return None

    def location_type(self):
        return self._move_and_find(self.ID_LOCATION_TYPE_SELECT)

    def location(self):
        return self._move_and_find(self.ID_LOCATION_INPUT)

    def number(self):
        return self._move_and_find(self.ID_NUMBER_INPUT)

    def neighborhood(self):
        return self._move_and_find(self.ID_NEIGHBORHOOD_INPUT)

    def complement(self):
        return self._move_and_find(self.ID_COMPLEMENT_INPUT)

    def city(self):
        return self._move_and_find(self.ID_CITY_INPUT)

    def phone_type(self):
        return self._move_and_find(self.ID_PHONE_TYPE_SELECT)

    def phone_ddd(self):
        return self._move_and_find(self.ID_PHONE_DDD_INPUT)

    def phone_number(self):
        return self._move_and_find(self.ID_PHONE_NUMBER_INPUT)

    def email(self):
        return self._move_and_find(self.ID_EMAIL_INPUT)

    def confirm_email(self):
        return self._move_and_find(self.ID_CONFIRM_EMAIL_INPUT)

    def other_insurances_yes(self):
        return self._parent(self._move_and_find_invisible(self.ID_YES_OTHER_INSURANCE_INPUT))

    def other_insurances_no(self):
        return self._parent(self._move_and_find_invisible(self.ID_NO_OTHER_INSURANCE_INPUT))

    def extreme_sports_yes(self):
        return self._parent(self._move_and_find_invisible(self.ID_YES_EXTREME_SPORTS_INPUT))

    def extreme_sports_no(self):
        return self._parent(self._move_and_find_invisible(self.ID_NO_EXTREME_SPORTS_INPUT))

    def ppe_yes(self):
        return self._parent(self._move_and_find_invisible(self.ID_YES_PPE_INPUT))

    def ppe_no(self):
        return self._parent(self._move_and_find_invisible(self.ID_NO_PPE_INPUT))

    def transactional_authorization(self):
        return self._move_and_find(self.ID_TRANSACTIONAL_AUTHORIZATION_INPUT)

    def away_occupation_no(self):
        return self._parent(self._move_and_find_invisible(self.ID_NO_AWAY_OCCUPATION))

    def no_alcohol(self):
        return self._parent(self._move_and_find_invisible(self.ID_NO_ALCOHOL))

    def no_drugs(self):
        return self._parent(self._move_and_find_invisible(self.ID_NO_DRUGS))

    def hire_proposal(self):
        self.driver.wait_clickable_xpath(self.XPATH_HIRE_PROPOSAL_BUTTON)
        return self.driver.find_by_xpath(self.XPATH_HIRE_PROPOSAL_BUTTON)

    def hire(self):
        self.driver.wait_clickable_xpath(self.XPATH_HIRE_BUTTON)
        return self.driver.find_by_xpath(self.XPATH_HIRE_BUTTON)

    def harness_content(self):
        return self.driver.find_by_id(self.ID_HARNESS_CONTENT)

    def finish(self):
        self.driver.wait_clickable_xpath(self.XPATH_FINISH_BUTTON)
        return self.driver.find_by_xpath(self.XPATH_FINISH_BUTTON)

    def person_data(self):
        self.driver.wait_clickable_xpath(self.XPATH_PERSON_DATA)
        return self.driver.find_by_xpath(self.XPATH_PERSON_DATA)

    def _move_and_find(self, el_id):
        o = self.driver.find_by_id(el_id)
        self.driver.scroll_to(o)
        return o

    def _move_and_find_invisible(self, el_id):
        o = self.driver.find_element(By.ID, el_id)
        self.driver.scroll_to(o)
        return o

    @classmethod
    def _parent(cls, el):
        return el.find_element(By.XPATH, '..')
