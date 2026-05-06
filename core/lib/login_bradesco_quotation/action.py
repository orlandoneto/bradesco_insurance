import dataclasses
import logging

from selenium.common import TimeoutException

from core.lib.login_bradesco_quotation.exceptions import LoginBradescoException
from core.lib.login_bradesco_quotation.page import LoginBradescoPage
from core.lib.utils import format_cnpj, format_cpf
from core.lib.webdriver.action import Action

logger = logging.getLogger(__name__)


@dataclasses.dataclass(frozen=True)
class LoginBradescoAction(Action[LoginBradescoPage]):

    def start_login_cnpj(self, cnpj: str):
        logger.info(f'Starting input cnpj with value {cnpj}')
        self.driver().wait_dom_ready()
        self.driver().send_keys_delay(
            self.page.cnpj_input,
            format_cnpj(cnpj)
        )
        logger.info(f'Clicking button to continue')
        self.page.continue_login_button().click()
        logger.info(f'Waiting for dom')
        self.driver().wait_dom_ready()
        logger.info(f'Dom is ready')
        return self

    def login_cpf_and_password(self, cpf: str, password: str):
        logger.info(f'Starting input cpf with value {cpf}')
        self.driver().wait_dom_ready()
        self.driver().send_keys_delay(
            self.page.cpf_input,
            format_cpf(cpf)
        )
        self.driver().send_keys_delay(self.page.password_input, password)
        logger.info(f'Clicking login button')
        self.page.login_button().click()
        logger.info(f'Waiting for dom')
        self.driver().wait_dom_ready()
        logger.info(f'Dom is ready')
        try:
            instructions = self.page.instructions()
            if instructions and instructions.is_displayed():
                raise LoginBradescoException.of(instructions.text, self.driver().screenshot())
        except TimeoutException:
            ...

        self.driver().wait_condition(lambda d: d.current_url.startswith('https://wwwn.bradescoseguros.com.br/'))
        return self
