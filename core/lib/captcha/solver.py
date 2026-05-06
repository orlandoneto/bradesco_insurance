import logging
import os
from typing import Any, Dict

import twocaptcha  # noqa
from selenium.webdriver.chrome.webdriver import WebDriver

from core.lib.webdriver.driver import CustomWebDriver

log = logging.getLogger(__name__)

FLATTEN_OBJECT_SCRIPT = 'window._flattenObject=function(e,t=2,n=!0){const c=e=>e&&"object"==typeof e,o=e=>e&&e instanceof HTMLElement;let f={};for(let r=0;r<t;r++)e=Object.keys(f).length?f:e,Object.keys(e).forEach(t=>{n&&o(e[t])||(c(e[t])?Object.keys(e[t]).forEach(r=>{if(n&&o(e[t][r]))return;const b=c(e[t][r])?`obj_${t}_${r}`:`${r}`;f[b]=e[t][r]}):f[t]=e[t])});return f};'
DATA_RECAPTCHA_SCRIPT = 'return window._flattenObject(window.___grecaptcha_cfg.clients[0]);'
SET_RESPONSE_SCRIPT = 'arguments[0].innerHTML = arguments[1];'
CALLBACK_SCRIPT = 'var flat = window._flattenObject(window.___grecaptcha_cfg.clients[0]); if (flat.callback) {flat.callback.call(window, arguments[0]);}'


class CaptchaSolver:
    def __init__(self) -> None:
        self.solver = twocaptcha.TwoCaptcha(**{
            'apiKey': os.environ.get('TWO_CAPTCHA_KEY'),
            'defaultTimeout': 120,
            'recaptchaTimeout': 600,
            'pollingInterval': 10,
        })

    def solve_captcha(self, driver: CustomWebDriver):
        log.info('trying to solve captcha')
        driver.execute_script(FLATTEN_OBJECT_SCRIPT)

        response: Dict[str, Any] = self.solver.recaptcha(
            sitekey=driver.execute_script(DATA_RECAPTCHA_SCRIPT).get('sitekey'),
            url=driver.current_url
        )

        g_captcha = driver.find_by_tag_name('textarea')
        driver.execute_script(SET_RESPONSE_SCRIPT, g_captcha, response.get('code'))
        driver.execute_script(CALLBACK_SCRIPT, response.get('code'))

        log.info('solved captcha')


solver = CaptchaSolver()
