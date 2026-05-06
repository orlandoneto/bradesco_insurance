import dataclasses
from typing import ClassVar

from selenium.webdriver.remote.webelement import WebElement

from core.lib.login_bradesco_quotation.constants import LOGIN_URL
from core.lib.webdriver.page import Page


@dataclasses.dataclass(frozen=True)
class LoginBradescoPage(Page):
    url: str = dataclasses.field(default=LOGIN_URL)

    ID_CNPJ_INPUT: ClassVar[str] = dataclasses.field(default='CpfCnpjTelaInicial')
    ID_CONTINUE_LOGIN_BUTTON: ClassVar[str] = dataclasses.field(default='tag_Home_Login-Continuar')

    ID_CPF_INPUT: ClassVar[str] = dataclasses.field(default='input_cpf_cnpj')
    ID_PASSWORD_INPUT: ClassVar[str] = dataclasses.field(default='input_senha')
    ID_LOGIN_BUTTON: ClassVar[str] = dataclasses.field(default='loginButton2')
    CLASS_NAME_INSTRUCTIONS: ClassVar[str] = dataclasses.field(default='instructions')

    XPATH_LIFE_INDIVIDUAL: ClassVar[str] = dataclasses.field(default="//a[text()=' Conferir ']")
    ID_TAB_LIFE: ClassVar[str] = dataclasses.field(default='vida')
    ID_TAB_LIFE_QUOTATIONS: ClassVar[str] = dataclasses.field(default='vida-cotacoes')
    ID_TAB_LIFE_QUOTATIONS_SINGLE_INSURANCE: ClassVar[str] = dataclasses.field(default='vida-cotacoes-seguroindividual')

    def cnpj_input(self) -> WebElement:
        return self.driver.find_by_id(self.ID_CNPJ_INPUT)

    def continue_login_button(self) -> WebElement:
        return self.driver.find_by_id(self.ID_CONTINUE_LOGIN_BUTTON)

    def cpf_input(self) -> WebElement:
        return self.driver.find_by_id(self.ID_CPF_INPUT)

    def password_input(self) -> WebElement:
        return self.driver.find_by_id(self.ID_PASSWORD_INPUT)

    def login_button(self) -> WebElement:
        return self.driver.find_by_id(self.ID_LOGIN_BUTTON)

    def life_individual_quick_shortcut(self) -> WebElement:
        self.driver.wait_clickable_xpath(self.XPATH_LIFE_INDIVIDUAL, 30)
        return self.driver.find_by_xpath(self.XPATH_LIFE_INDIVIDUAL)

    def instructions(self) -> WebElement:
        return self.driver.find_by_class_name(self.CLASS_NAME_INSTRUCTIONS)

    def tab_life(self) -> WebElement:
        self.driver.wait_clickable_id(self.ID_TAB_LIFE)
        return self.driver.find_by_id(self.ID_TAB_LIFE)

    def tab_life_quotations(self) -> WebElement:
        self.driver.wait_clickable_id(self.ID_TAB_LIFE_QUOTATIONS)
        return self.driver.find_by_id(self.ID_TAB_LIFE_QUOTATIONS)

    def tab_life_quotations_single_insurance(self) -> WebElement:
        self.driver.wait_clickable_id(self.ID_TAB_LIFE_QUOTATIONS_SINGLE_INSURANCE)
        return self.driver.find_by_id(self.ID_TAB_LIFE_QUOTATIONS_SINGLE_INSURANCE)
