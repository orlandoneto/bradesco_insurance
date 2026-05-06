import dataclasses
import datetime
import logging
from typing import Literal, List, Union, Dict

log = logging.getLogger(__name__)

AgencyPercent = Union[
    Literal['0.01'],
    Literal['20'],
    Literal['30'],
    Literal['40'],
    Literal['50'],
    Literal['100'],
    Literal['120'],
    Literal['150'],
]

BrokeragePercent = Union[
    Literal['27.83000000'],
    Literal['40.67000000'],
    Literal['51.67000000'],
    Literal['62.67000000'],
    Literal['73.67000000']
]

MaritalStatus = Union[
    Literal['single'],
    Literal['married'],
    Literal['widowed'],
    Literal['divorced'],
    Literal['separated'],
]

MARITAL_STATUS_MAP: Dict[MaritalStatus, str] = {
    'single': '3',
    'married': '4',
    'widowed': '5',
    'divorced': '6',
    'separated': '8',
}

DEFAULT_COVERAGES = [
    'Assistência Pet Essencial',
    'Assistência Cesta Básica (6 x 200,00)',
    'Assistência Segunda Opinião Médica Internacional',
    'Assistência Proteção Pessoal',
    'Assistência Residencial Básica',
    'Assistência Motorista Amigo',
]


def default_coverages():
    return DEFAULT_COVERAGES


@dataclasses.dataclass
class ProposalInfo:
    cpf: str
    birth_date: datetime.date
    sex: Literal['M'] | Literal['F']
    agency_percent: str = '150,00'
    brokerage_percent: str = '50,00'
    payment_frequency: str = 'M'
    accidental_death_cents: int = 20618000
    coverages: List[str] = dataclasses.field(default_factory=default_coverages)


@dataclasses.dataclass
class PaymentInfo:
    bank_agency: str
    bank_account: str
    third_party_cpf: str | None = None


@dataclasses.dataclass(frozen=True)
class BasicInfo:
    marital_status: MaritalStatus = 'single'
    occupation_id: str = '469'
    rent_value_cents: int = 151800
    height: int = 169
    weight: int = 85


@dataclasses.dataclass(frozen=True)
class AddressInfo:
    postal_code: str
    number: str
    location: str = None
    neighborhood: str = None
    complement: str = None


@dataclasses.dataclass(frozen=True)
class ContactInfo:
    phone_number: str
    email: str


@dataclasses.dataclass(frozen=True)
class FinishedProposalInfo:
    proposal_number: str
    proposal_date: datetime.date
    person_name: str
    quotation: str

    @staticmethod
    def of(harness_content_list: List[str]):
        log.info(harness_content_list)
        labels = {x: i for i, x in enumerate(harness_content_list)}

        def opt(label):
            if labels.get(label) is not None:
                return harness_content_list[labels[label] + 1]
            return None

        date = opt('Data da Proposta:') or opt('Data de Assin. da Proposta')
        number = opt('Número Proposta:') or opt('Número da Proposta')
        person = opt('Proponente:') or opt('Nome')
        quotation = opt('Cotação/Estudo:') or opt('Cotação/Estudo')

        return FinishedProposalInfo(
            proposal_number=number,
            proposal_date=datetime.datetime.strptime(date, '%d/%m/%Y'),
            person_name=person,
            quotation=quotation
        )
