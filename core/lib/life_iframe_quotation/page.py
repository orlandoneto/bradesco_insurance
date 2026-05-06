import dataclasses

from selenium.webdriver.remote.webelement import WebElement

from core.lib.webdriver.page import Page


@dataclasses.dataclass(frozen=True)
class LifeIframeQuotationPage(Page):

    def iframe(self) -> WebElement:
        return self.driver.find_iframes(required_count=2)[0]
