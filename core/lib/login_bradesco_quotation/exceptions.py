class LoginBradescoException(Exception):
    def __init__(self, message, screenshot_base_64: str):
        super().__init__(message)
        self.message = message
        self.screenshot_base_64 = screenshot_base_64

    def get_code(self):
        return 'login_exception'

    @classmethod
    def of(cls, text, screenshot_base_64):
        if 'acessos' in text:
            return MaxAccessAttempsException(text, screenshot_base_64)
        return LoginBradescoException(text, screenshot_base_64)


class MaxAccessAttempsException(LoginBradescoException):

    def get_code(self):
        return 'max_access_attemps'
