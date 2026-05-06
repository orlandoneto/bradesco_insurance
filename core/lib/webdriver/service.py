import dataclasses
from typing import TypeVar, Generic

from core.lib.webdriver.action import Action

T = TypeVar("T", bound=Action)


@dataclasses.dataclass(frozen=True)
class Service(Generic[T]):
    action: T = dataclasses.field()
