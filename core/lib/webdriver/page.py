import dataclasses

from core.lib.webdriver.driver import CustomWebDriver, new_driver


@dataclasses.dataclass(frozen=True)
class Page:
    driver: CustomWebDriver = dataclasses.field()
    url: str = dataclasses.field()
    skip_load: bool = dataclasses.field(default=False)

    def __post_init__(self):
        if not self.skip_load:
            self.go_to_initial_url()

    def go_to_initial_url(self):
        self.driver.get(self.url)