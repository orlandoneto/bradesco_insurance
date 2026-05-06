import dataclasses
import logging

from selenium.common import WebDriverException

from core.lib.login_bradesco_quotation.action import LoginBradescoAction
from core.lib.login_bradesco_quotation.page import LoginBradescoPage
from core.lib.webdriver.service import Service

logger = logging.getLogger(__name__)


@dataclasses.dataclass(frozen=True)
class LoginBradescoService(Service[LoginBradescoAction]):

    def login(self, cnpj, cpf, password):
        return self.action.start_login_cnpj(cnpj).login_cpf_and_password(cpf, password)


def get_login_bradesco_service(d):
    return LoginBradescoService(action=LoginBradescoAction(page=LoginBradescoPage(driver=d)))
