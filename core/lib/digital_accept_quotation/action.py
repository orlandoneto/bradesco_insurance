import dataclasses
import datetime
from typing import Literal

from selenium.common import WebDriverException
from selenium.webdriver.support.select import Select

from core.lib.captcha.solver import solver
from core.lib.digital_accept_quotation.page import DigitalAcceptQuotationPage
from core.lib.utils import format_cpf
from core.lib.webdriver.action import Action


@dataclasses.dataclass(frozen=True)
class DigitalAcceptQuotationAction(Action[DigitalAcceptQuotationPage]):
    def input_cpf(self, cpf):
        self.driver().send_keys_delay(self.page.cpf_input, format_cpf(cpf))
        return self

    def input_birthdate(self, birthdate: datetime.date):
        self.driver().send_keys_delay(self.page.birthdate_input, birthdate.strftime("%d/%m/%Y"))
        return self

    def select_sex(self, sex: Literal['M'] | Literal['F']):
        self.driver().select_and_wait(
            self.page.sex_select,
            sex
        )
        return self

    def _ensure_cookies_are_accepted(self):
        try:
            accept_cookies = self.page.accept_cookies()
            if accept_cookies and accept_cookies.is_displayed():
                accept_cookies.click()
        except WebDriverException:
            ...

    def click_access(self):
        self._ensure_cookies_are_accepted()
        self.page.button_access().click()
        try:
            self.page.pin_code_input()
        except WebDriverException:
            ...
        return self

    def input_pincode(self, pincode):
        self.driver().send_keys_delay(self.page.pin_code_input, pincode)
        return self

    def solve_recaptcha(self):
        solver.solve_recaptcha(self.driver())
        return self

    def click_continue(self):
        self.page.button_continue().click()
        return self
