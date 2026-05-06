class ProcessBradescoQuotationException(Exception):
    def __init__(self, message: str, screenshot_base_64: str, code: str | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.screenshot_base_64 = screenshot_base_64
        self.code = code

    def get_code(self):
        return self.code or 'process_bradesco_exception'


class RuntimeProcessBradescoQuotationException(ProcessBradescoQuotationException):

    def get_code(self):
        return 'runtime_exception'


class ValidationQuotationException(ProcessBradescoQuotationException):

    def get_code(self):
        return 'validation_error'


class NoItemsForSearchException(ProcessBradescoQuotationException):
    def __init__(self, cpf: str, screenshot_base_64) -> None:
        super().__init__(f'No items found for {cpf}', screenshot_base_64)

    def get_code(self):
        return 'no_items_search_list'


class QuotationNotUpdatableException(ProcessBradescoQuotationException):
    def __init__(self, cpf: str, screenshot_base_64) -> None:
        super().__init__(f'Quotation not updatable for {cpf}', screenshot_base_64)

    def get_code(self):
        return 'not_updatable'


class ErrorPageException(ProcessBradescoQuotationException):
    def __init__(self, screenshot_base_64):
        super().__init__('Error page', screenshot_base_64)

    def get_code(self):
        return 'error_page'
