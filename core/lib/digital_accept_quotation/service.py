import dataclasses
import datetime
import time
from typing import Literal

from core.lib.digital_accept_quotation.action import DigitalAcceptQuotationAction
from core.lib.digital_accept_quotation.constants import DIGITAL_ACCEPT_QUOTATION_URL
from core.lib.digital_accept_quotation.page import DigitalAcceptQuotationPage
from core.lib.webdriver.driver import new_driver
from core.lib.webdriver.service import Service


@dataclasses.dataclass(frozen=True)
class DigitalAcceptQuotationService(Service[DigitalAcceptQuotationAction]):
    def start_digital_accept(
            self,
            cpf: str,
            birthdate: datetime.date,
            sex: Literal['M'] | Literal['F'],
    ):
        return (self
                .action
                .input_cpf(cpf)
                .input_birthdate(birthdate)
                .select_sex(sex)
                .click_access())

    def finish_digital_accept(
            self,
            pincode: str
    ):
        return (
            self
            .action
            .input_pincode(pincode)
            .solve_recaptcha()
            .click_continue()
        )


def get_digital_accept_service(driver):
    return DigitalAcceptQuotationService(
        action=DigitalAcceptQuotationAction(
            page=DigitalAcceptQuotationPage(
                driver=driver,
                url=DIGITAL_ACCEPT_QUOTATION_URL
            )
        )
    )


if __name__ == '__main__':
    with new_driver(
            headless=False,
            base_folder='/home/artur/Documents/Projects/Python/bradesco-insurance/webdriver/'
    ) as d:
        service = get_digital_accept_service(d)
        service.start_digital_accept(
            cpf='05213730345',
            birthdate=datetime.date(2002, 3, 11),
            sex='M'
        )

        time.sleep(1)
        service.finish_digital_accept(
            pincode='123456'
        )

        time.sleep(10)
