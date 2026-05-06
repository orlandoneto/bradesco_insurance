import dataclasses
from typing import ClassVar

from selenium.webdriver.common.by import By

from core.lib.webdriver.page import Page


@dataclasses.dataclass(frozen=True)
class DigitalAcceptQuotationPage(Page):
    ID_CPF_INPUT: ClassVar[str] = dataclasses.field(
        default='atend-auto-cpf-cnpj'
    )
    ID_BIRTHDATE_INPUT: ClassVar[str] = dataclasses.field(
        default='dtNascimento'
    )
    ID_SEX_SELECT: ClassVar[str] = dataclasses.field(
        default='viewns_Z7_MPD81G80P00I606CCN3N6D2866_:j_id_c:sexo'
    )
    ID_ACCEPT_COOKIES: ClassVar[str] = dataclasses.field(
        default='adopt-accept-all-button'
    )
    ID_BUTTON_ACCESS: ClassVar[str] = dataclasses.field(
        default='viewns_Z7_MPD81G80P00I606CCN3N6D2866_:j_id_c:j_id_s'
    )
    ID_PINCODE_INPUT: ClassVar[str] = dataclasses.field(
        default='viewns_Z7_MPD81G80P00I606CCN3N6D2866_:j_id_w:pinCode'
    )
    CLASS_NAME_RECAPTCHA_DIV: ClassVar[str] = dataclasses.field(
        default='g-recaptcha'
    )
    ID_BUTTON_CONTINUE: ClassVar[str] = dataclasses.field(
        default='viewns_Z7_MPD81G80P00I606CCN3N6D2866_:j_id_w:j_id_1a'
    )

    def cpf_input(self):
        self.driver.wait_clickable_id(self.ID_CPF_INPUT)
        return self.driver.find_by_id(self.ID_CPF_INPUT)

    def birthdate_input(self):
        self.driver.wait_clickable_id(self.ID_BIRTHDATE_INPUT)
        return self.driver.find_by_id(self.ID_BIRTHDATE_INPUT)

    def sex_select(self):
        self.driver.wait_clickable_id(self.ID_SEX_SELECT)
        return self.driver.find_by_id(self.ID_SEX_SELECT)

    def accept_cookies(self):
        self.driver.wait_clickable_id(self.ID_ACCEPT_COOKIES, timeout=3)
        return self.driver.find_by_id(self.ID_ACCEPT_COOKIES, timeout=3)

    def button_access(self):
        self.driver.wait_clickable_id(self.ID_BUTTON_ACCESS)
        return self.driver.find_by_id(self.ID_BUTTON_ACCESS)

    def pin_code_input(self):
        self.driver.wait_clickable_id(self.ID_PINCODE_INPUT)
        return self.driver.find_by_id(self.ID_PINCODE_INPUT)

    def recaptcha_div(self):
        return self.driver.find_by_class_name(self.CLASS_NAME_RECAPTCHA_DIV)

    def button_continue(self):
        return self.driver.find_by_class_name(self.ID_BUTTON_CONTINUE)
