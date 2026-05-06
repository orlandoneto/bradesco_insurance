import os

WEBDRIVER_BASE_PATH = os.getenv('WEBDRIVER_BASE_PATH', '/tmp')
HEADLESS = bool(int(os.getenv('HEADLESS', '1')))
CHROME_BINARY = os.getenv('CHROME_BINARY')
CHROMEDRIVER_PATH = os.getenv('CHROMEDRIVER_PATH')
PAGE_LOAD_TIMEOUT = int(os.getenv('PAGE_LOAD_TIMEOUT', '60'))
DEFAULT_TIMEOUT = int(os.getenv('DEFAULT_TIMEOUT', '5'))
