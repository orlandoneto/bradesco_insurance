import dataclasses
import logging

from core.lib.life_iframe_quotation.page import LifeIframeQuotationPage
from core.lib.process_bradesco_quotation.constants import HOME_URL
from core.lib.webdriver.action import Action

logger = logging.getLogger(__name__)


@dataclasses.dataclass(frozen=True)
class LifeIframeQuotationAction(Action[LifeIframeQuotationPage]):

    def get_iframe_src(self) -> str:
        logger.info(f'Getting iframe src')
        self.driver().wait_dom_ready()
        self.driver().get(HOME_URL)
        self.driver().wait_dom_ready()
        src = self.page.iframe().get_attribute('src')
        logger.info(f'Found iframe src {src}')
        return src
