import uuid

from cryptography.fernet import Fernet
from django.conf import settings
from django.db import models
from django.utils.timezone import now
from django.utils.translation import gettext_lazy as _

fernet = Fernet(settings.ENCRYPT_KEY.encode())

ALL_COVERAGES = [
    'Assistência Funeral Individual - R$ 5 mil',
    'Assistência Funeral Familiar Ampliada - R$ 5 mil',
    'Assistência Funeral Individual - R$ 25 mil',
    'Assistência Funeral Familiar Ampliada - R$ 25 mil',
    'Assistência Funeral Individual - R$ 55 mil',
    'Assistência Funeral Familiar Ampliada - R$ 55 mil',
    'Assistência Pet Ampliado',
    'Assistência Pet Especial',
    'Assistência Pet Essencial',
    'Assistência Cesta Natalidade',
    'Assistência Cesta Básica (6 x 200,00)',
    'Assistência Cesta Básica (6 x 300,00)',
    'Assistência Orientação Psicológica Individual',
    'Assistência Orientação Psicológica Familiar',
    'Assistência Orientação Nutricional Individual',
    'Assistência Orientação Nutricional Familiar',
    'Assistência Palavra de Médico Individual',
    'Assistência Palavra de Médico Familiar',
    'Assistência Segunda Opinião Médica Internacional',
    'Assistência Proteção Pessoal',
    'Assistência Residencial Básica',
    'Assistência Check Up Lar Kids',
    'Assistência Motorista Amigo',
]


class BradescoConfig(models.Model):
    class Meta:
        verbose_name = _("Bradesco Config")
        verbose_name_plural = _("Bradesco Configs")
        db_table = "bradesco_config"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    cnpj = models.CharField(max_length=14)
    cpf = models.CharField(max_length=11)
    _password = models.BinaryField()

    updated_at = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def password(self):
        if self._password:
            return fernet.decrypt(self._password).decode()
        return None

    @password.setter
    def password(self, value):
        self._password = fernet.encrypt(value.encode())

    def __str__(self):
        return f'Config(cnpj={self.cnpj}, cpf={self.cpf})'

    def __repr__(self):
        return self.__str__()


class Bank(models.Model):
    class Meta:
        db_table = 'bank'
        verbose_name = _('Bank')
        verbose_name_plural = _('Banks')

    id = models.CharField(_('Bank ID'), max_length=4, primary_key=True)
    ispb = models.CharField(_('Bank full name'), max_length=255)
    registration = models.CharField(_('Bank registration (CNPJ)'), max_length=255)
    full_name = models.CharField(_('Bank full name'), max_length=255)
    short_name = models.CharField(_('Bank short name'), max_length=255)


class StateFederation(models.Model):
    class Meta:
        db_table = 'state_federation'
        verbose_name = _('State Federation')
        verbose_name_plural = _('State Federations')

    id = models.CharField(_('State Federation ID'), max_length=2, primary_key=True)
    acronym = models.CharField(_('State federation description'), max_length=255)
    description = models.CharField(_('State federation description'), max_length=255)
    lat = models.DecimalField(_('State federation latitude'), max_digits=9, decimal_places=6)
    lon = models.DecimalField(_('State federation longitude'), max_digits=9, decimal_places=6)
    region = models.CharField(_('State federation region'), max_length=255)


class City(models.Model):
    class Meta:
        db_table = 'city'
        verbose_name = _('City')
        verbose_name_plural = _('Cities')

    id = models.CharField(_('City ID'), max_length=7, primary_key=True)
    description = models.CharField(_('Bank description'), max_length=255)
    lat = models.DecimalField(_('City latitude'), max_digits=9, decimal_places=6)
    lon = models.DecimalField(_('City longitude'), max_digits=9, decimal_places=6)
    is_capital = models.BooleanField(_('City is capital'), default=False)
    state_federation = models.ForeignKey(to='core.StateFederation', on_delete=models.RESTRICT)
    siafi = models.CharField(max_length=4, unique=True)
    ddd = models.CharField(_('City phone code'), max_length=2)
    timezone = models.CharField(_('City timezone'), max_length=255)


class Status(models.TextChoices):
    PENDING = 'PENDING', _('Pending')
    PROCESSING = 'PROCESSING', _('Processing')
    CREATED_QUOTATION = 'CREATED_QUOTATION', _('Created Quotation')
    WAITING_CODE = 'WAITING_CODE', _('Waiting Code')
    ACCEPTED = 'ACCEPTED', _('Accepted')
    ERROR = 'ERROR', _('Error')


class Sex(models.TextChoices):
    M = 'M', _('Male')
    F = 'F', _('Female')


class PaymentFrequency(models.TextChoices):
    M = 'M', _('Monthly')
    Y = 'Y', _('Yearly')


class AgencyPercent(models.TextChoices):
    P0 = '0,00', _('0,00%')
    P1 = '0,01', _('0,01%')
    P10 = '10,00', _('10%')
    P20 = '20,00', _('20%')
    P30 = '30,00', _('30%')
    P40 = '40,00', _('40%')
    P50 = '50,00', _('50%')
    P100 = '100,00', _('100%')
    P120 = '120,00', _('120%')
    P150 = '150,00', _('150%')


class BrokeragePercent(models.TextChoices):
    P10 = '10,00', _('10%')
    P20 = '20,00', _('20%')
    P30 = '30,00', _('30%')
    P40 = '40,00', _('40%')
    P50 = '50,00', _('50%')


class Quotation(models.Model):
    class Meta:
        db_table = 'quotation'
        verbose_name = _('Quotation')
        verbose_name_plural = _('Quotations')

    id = models.UUIDField(_('ID'), primary_key=True, default=uuid.uuid4, editable=False)

    status = models.CharField(_('Quotation status'), max_length=20, default=Status.PENDING, choices=Status.choices)

    cpf = models.CharField(_('CPF'), max_length=11, unique=True)
    birth_date = models.DateField(_('Birth date'))

    created_at = models.DateTimeField(_('Created at'), auto_now_add=True)
    updated_at = models.DateTimeField(_('Updated at'), auto_now=True)
    processed_at = models.DateTimeField(_('Processed at'), null=True)
    accepted_at = models.DateTimeField(_('Accepted at'), null=True)

    bank = models.ForeignKey(to='core.Bank', on_delete=models.RESTRICT)
    bank_agency = models.CharField(_('Bank agency'), max_length=20)
    bank_account = models.CharField(_('Bank account'), max_length=20)

    phone_number = models.CharField(_('Phone number'), max_length=14)

    # Optional fields
    name = models.CharField(_('Name'), max_length=255, null=True, blank=True)
    postal_code = models.CharField(_('Postal code'), max_length=8, null=True, blank=True)
    city = models.ForeignKey(to='core.City', on_delete=models.RESTRICT, null=True, blank=True)
    street = models.CharField(_('Street'), max_length=255, null=True, blank=True)
    neighborhood = models.CharField(_('Neighborhood'), max_length=255, null=True, blank=True)
    number = models.CharField(_('Number'), max_length=255, null=True, blank=True)
    complement = models.CharField(_('Complement'), max_length=255, null=True, blank=True)
    email = models.EmailField(_('E-mail'), null=True, blank=True)
    sex = models.CharField(_('Sex'), max_length=1, default=Sex.M, choices=Sex.choices)

    # Proposal Config
    agency_percent = models.CharField(
        _('Agency percent'),
        max_length=6,
        choices=AgencyPercent.choices,
        default=AgencyPercent.P150
    )
    brokerage_percent = models.CharField(
        _('Agency percent'),
        max_length=5,
        choices=BrokeragePercent.choices,
        default=BrokeragePercent.P50
    )
    payment_frequency = models.CharField(
        _('Payment Frequency'), max_length=1, choices=PaymentFrequency.choices,
        default='M'
    )
    accidental_death_cents = models.PositiveBigIntegerField(
        _('Accidental death cents'), default=20618000
    )
    coverages = models.TextField(
        _('Coverages'), null=True, blank=True
    )

    # Error
    error_code = models.CharField(_('Error code'), max_length=255, null=True, blank=True)
    error_details = models.TextField(_('Error Details'), null=True, blank=True)
    error_screenshot = models.TextField(_('Error screenshot'), null=True, blank=True)

    # Proposal Fields
    proposal_number = models.CharField(_('Proposal number'), max_length=255, null=True, blank=True)
    proposal_date = models.DateField(_('Proposal date'), null=True, blank=True)
    person_name: str = models.CharField(max_length=255, null=True, blank=True)
    quotation: str = models.CharField(max_length=255, null=True, blank=True)
    accept_code: str = models.CharField(_('Accept code'), max_length=255, null=True, blank=True)

    def __str__(self):
        return f'Quotation(cpf={self.cpf})'

    def __repr__(self):
        return self.__str__()

    def mark_as_error(self, error_code: str, error_details: str = None, error_screenshot=None):
        self.error_code = error_code
        self.error_details = error_details
        self.error_screenshot = error_screenshot
        self.status = Status.ERROR
        self.save()

    def mark_as_waiting_for_code(self):
        self.status = Status.WAITING_CODE
        self.save()

    def mark_as_accepted(self):
        self.status = Status.ACCEPTED
        self.save()

    def mark_as_processing(self):
        self.status = Status.PROCESSING
        self.save()

    def mark_as_created_quotation(self, process: bool = True):
        self.status = Status.CREATED_QUOTATION
        if process:
            self.processed_at = now()
        self.save()

    def has_code(self):
        return self.accept_code is not None
