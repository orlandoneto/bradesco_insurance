import os
import random
import shutil
import time
from tempfile import mkdtemp
from typing import Any, Callable, List

from selenium import webdriver
from selenium.common import StaleElementReferenceException, TimeoutException, WebDriverException
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.webdriver import WebDriver
from selenium.webdriver.common.by import By
from selenium.webdriver.remote.webelement import WebElement
from selenium.webdriver.support import expected_conditions as ec
from selenium.webdriver.support.select import Select
from selenium.webdriver.support.wait import WebDriverWait
from selenium_stealth import stealth

from core.lib.webdriver.constants import (HEADLESS, WEBDRIVER_BASE_PATH, CHROME_BINARY,
                                          CHROMEDRIVER_PATH, PAGE_LOAD_TIMEOUT, DEFAULT_TIMEOUT)


class CustomWebDriver(WebDriver):
    def __init__(self, options, service, download_folder, base_folder):
        super().__init__(options, service)
        self.options = options
        self.download_folder = download_folder
        self.base_folder = base_folder

    def remove_folder(self):
        try:
            if os.path.exists(self.download_folder):
                shutil.rmtree(self.download_folder, ignore_errors=True)
        except AttributeError:
            ...
        try:
            if os.path.exists(self.base_folder):
                shutil.rmtree(self.base_folder, ignore_errors=True)
        except AttributeError:
            ...

    def close(self) -> None:
        super().close()

    def quit(self) -> None:
        self.remove_folder()
        super().quit()

    def __exit__(self, *args, **kwargs):
        self.quit()

    def __enter__(self):
        return self

    def new_tab(self):
        expected_new_windows = len(self.window_handles) + 1
        self.switch_to.new_window('tab')
        self.wait_condition(lambda d: len(d.window_handles) == expected_new_windows)

    def close_tab(self):
        handles = self.window_handles

        if len(handles) == 1:
            return
        current_handle = self.current_window_handle
        current_index = handles.index(current_handle)

        self.close()

        self.wait_condition(lambda d: len(d.window_handles) == len(handles) - 1)
        new_handles = self.window_handles

        if current_index == 0:
            new_index = 0
        else:
            new_index = current_index - 1

        if new_index >= len(new_handles):
            new_index = len(new_handles) - 1

        self.switch_to.window(new_handles[new_index])

    def scroll_to(self, element: WebElement):
        self.execute_script('arguments[0].scrollIntoViewIfNeeded(true);', element)

    def safe_click(self, element: Callable[..., WebElement]):
        last_ex = None
        for i in range(3):
            try:
                element().click()
                return
            except WebDriverException as ex:
                self.wait(0.3)
                last_ex = ex

        raise last_ex if last_ex else RuntimeError(f'Failed to click element')

    def send_keys_delay(self, element: Callable[..., WebElement], keys, min_delay=0.15, max_delay=0.3):
        last_ex = None
        for i in range(3):
            try:
                el = element()
                el.click()
                self.wait(0.3)
                el.clear()
                self.wait(0.3)
                for key in keys:
                    el.send_keys(key)
                    self.wait(random.uniform(min_delay, max_delay))
                return self
            except WebDriverException as ex:
                self.wait(0.3)
                last_ex = ex

        raise last_ex if last_ex else RuntimeError(f'Failed to set value {keys}')

    def select_and_wait(self, el_fn, expected_select_value, select_fn: Callable = None):
        get_select = lambda: Select(el_fn())
        is_value = lambda: len(get_select().all_selected_options) and (
                get_select().all_selected_options[0].get_attribute('value') == expected_select_value
                or
                get_select().all_selected_options[0].text == expected_select_value
        )
        for i in range(3):
            try:
                if is_value():
                    return
                break
            except StaleElementReferenceException:
                self.wait(0.3)

        for i in range(3):
            try:
                if select_fn is not None:
                    select_fn(get_select())
                else:
                    get_select().select_by_value(expected_select_value)
                break
            except StaleElementReferenceException:
                self.wait(0.3)

        try:
            self.wait_condition(
                lambda d: is_value(),
                timeout=2,
            )
        except TimeoutException:
            selected_value = (
                    get_select().all_selected_options[0].get_attribute('value') or
                    get_select().all_selected_options[0].text
            )
            raise RuntimeError(f'Selected value {selected_value} is not the expected value {expected_select_value}')
        return

    @classmethod
    def wait(cls, amount):
        time.sleep(amount)

    def wait_condition(self, condition: Any, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return WebDriverWait(
            self,
            timeout=timeout,
            ignored_exceptions=(StaleElementReferenceException,)
        ).until(condition)

    def wait_presence(self, by: str, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_condition(ec.presence_of_element_located(
            (by, val)
        ), timeout)

    def wait_visibility(self, by: str, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_condition(ec.visibility_of_element_located(
            (by, val)
        ), timeout)

    def wait_invisibility(self, by: str, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_condition(ec.invisibility_of_element_located(
            (by, val)
        ), timeout)

    def wait_clickable(self, by: str, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_condition(ec.element_to_be_clickable(
            (by, val)
        ), timeout)

    def wait_clickable_element(self, el, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_condition(ec.element_to_be_clickable(
            el
        ), timeout)

    def wait_clickable_id(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_clickable(By.ID, val, timeout)

    def wait_clickable_xpath(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_clickable(By.XPATH, val, timeout)

    def wait_clickable_name(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_clickable(By.NAME, val, timeout)

    def wait_presence_id(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.wait_presence(By.ID, val, timeout)

    def find_by(self, by, val, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        self.wait_visibility(by, val, timeout)
        return self.find_element(by, val)

    def find_by_id(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.find_by(By.ID, val, timeout)

    def find_by_class_name(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.find_by(By.CLASS_NAME, val, timeout)

    def find_all_by_class_name(self, val: str) -> List[WebElement]:
        return self.find_elements(By.CLASS_NAME, val)

    def find_by_tag_name(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.find_by(By.TAG_NAME, val, timeout)

    def find_by_xpath(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.find_by(By.XPATH, val, timeout)

    def find_by_name(self, val: str, timeout: int = DEFAULT_TIMEOUT) -> WebElement:
        return self.find_by(By.NAME, val, timeout)

    def wait_until_input_value_is_by_id(self, el_id: str, value: Any) -> WebElement:
        return self.wait_condition(
            lambda x: str(x.find_by_id(el_id).get_attribute('value')) == str(value)
        )

    def wait_until_input_value(self, by: str, by_el: str, value: Any) -> WebElement:
        def is_value(x):
            current_val = str(x.find_by(by, by_el).get_attribute('value'))
            is_val = False
            set_val = ''
            if isinstance(value, str):
                expected_value = str(value)
                is_val = current_val == expected_value
            elif isinstance(value, list):
                is_val = current_val in value
                set_val = value[0]

            if is_val:
                return is_val
            x.find_by(by, by_el).click()
            x.find_by(by, by_el).send_keys(set_val)
            return is_val

        return self.wait_condition(
            is_value
        )

    def empty_and_set_value(
            self,
            input_f: Callable[[], WebElement],
            input_id: str,
            value: Any,
            expected_values: Any = None,
            input_by: str = By.ID,
            empty: bool = True,
    ):
        if not expected_values:
            values = [str(value)]
        else:
            values = expected_values
        if empty:
            input_el = input_f()
            input_el.clear()
            self.wait_until_input_value(input_by, input_id, '')
        input_el = input_f()
        input_el.click()
        self.send_keys_delay(input_f, str(value))
        self.wait_until_input_value(input_by, input_id, values)

    def screenshot(self) -> str:
        return self.get_screenshot_as_base64()

    def find_iframes(self, required_count: int = 1):
        self.wait_condition(
            lambda x: len(x.find_elements(By.TAG_NAME, 'iframe')) == required_count
        )
        return self.find_elements(By.TAG_NAME, 'iframe')

    def wait_dom_ready(self):
        self.wait_condition(
            lambda x: x.execute_script("return document.readyState") == 'complete',
            timeout=30
        )


def new_driver(
        headless: bool = HEADLESS,
        proxy: str = None,
        base_folder: str = None
) -> CustomWebDriver:
    options = webdriver.ChromeOptions()
    if base_folder is None:
        base_folder = mkdtemp(dir=WEBDRIVER_BASE_PATH)
    download_folder = os.path.join(base_folder, 'downloads')
    os.makedirs(download_folder, exist_ok=True)

    prefs = {
        'download.prompt_for_download': False,
        'download.default_directory': download_folder,
        'download.directory_upgrade': True,
        'plugins.always_open_pdf_externally': True,
    }

    if headless:
        options.add_argument('--headless=new')

    options.add_argument('--no-sandbox')
    if proxy:
        options.add_argument(f'--proxy-server={proxy}')
    options.page_load_strategy = 'eager'
    options.add_argument('--disable-gpu')
    options.add_argument('--disable-extensions')
    options.add_argument('--window-size=1366,768')
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument('--disable-dev-tools')
    options.add_argument("--dns-prefetch-disable")
    options.add_argument(f'--user-data-dir={base_folder}')
    options.add_argument(f'--data-path={base_folder}')
    options.add_argument(f'--disk-cache-dir={base_folder}')
    options.add_argument('--disable-browser-side-navigation')
    options.add_argument('--no-zygote')
    options.add_argument('--disable-blink-features=AutomationControlled')
    options.add_experimental_option('excludeSwitches', ['enable-automation'])
    options.add_experimental_option('useAutomationExtension', False)

    if CHROME_BINARY:
        options.binary_location = CHROME_BINARY

    chromedriver_path = CHROMEDRIVER_PATH
    options.add_experimental_option('prefs', prefs)

    if chromedriver_path is None:
        raise RuntimeError('Not implemented')
    driver = CustomWebDriver(
        service=Service(executable_path=chromedriver_path),
        options=options,
        base_folder=base_folder,
        download_folder=download_folder,
    )
    driver.set_page_load_timeout(PAGE_LOAD_TIMEOUT)
    driver.execute_cdp_cmd('Page.setDownloadBehavior', {
        'behavior': 'allow',
        'downloadPath': download_folder,
    })
    driver.maximize_window()
    driver.set_window_rect(x=0, y=0, width=1366, height=768)
    l: Any = ["pt-BR", 'pt']
    stealth(
        driver,
        languages=l,
        vendor='Google Inc.',
        platform='Win64',
        webgl_vendor='Intel Inc.',
        renderer='Intel Iris OpenGL Engine',
        fix_hairline=True,
    )
    return driver
