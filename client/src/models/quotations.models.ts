import {Bank} from "@/models/banks.models.ts";
import {City} from "@/models/cities.models.ts";
import {formatDateTime} from "@/lib/date-utils.ts";
import {formatCPF} from "@/lib/cpf-utils.ts";
import {AgencyPercent, BrokeragePercent, PaymentFrequency} from "@/models/upload.models.ts";

export type QuotationStatus =
  'PENDING'
  | 'PROCESSING'
  | 'CREATED_QUOTATION'
  | 'WAITING_CODE'
  | 'ACCEPTED'
  | 'ERROR';

export type Sex = 'M' | 'F';


export interface Quotation {
  id: string;
  cpf: string;
  status: QuotationStatus;
  birth_date: string; // ISO string
  bank: Bank | string;
  bank_agency: string;
  bank_account: string;
  phone_number: string;
  email: string;
  sex: Sex;

  created_at: string;
  updated_at: string;
  processed_at: string;

  name?: string;
  person_name?: string;
  postal_code?: string;
  city?: City | string;
  street?: string;
  neighborhood?: string;
  number?: string;
  complement?: string;

  agency_percent: AgencyPercent;
  brokerage_percent: BrokeragePercent;
  payment_frequency: PaymentFrequency;
  accidental_death_cents: number;
  coverages: string;

  quotation?: string;
  proposal_number?: string;
  accept_code?: string;

  error_code?: string;
  error_screenshot?: string;

  displayCpf(): string;

  displayProposalNumber(): string;

  displayQuotation(): string;

  displayStatus(): string;

  displayPerson(): string;

  displayProcessedAt(): string;

  displayError(): string;
}


export class QuotationImpl implements Quotation {
  id: string;
  cpf: string;
  status: QuotationStatus;
  birth_date: string;
  bank: Bank | string;
  bank_agency: string;
  bank_account: string;
  phone_number: string;
  email: string;
  sex: Sex;

  created_at: string;
  updated_at: string;
  processed_at: string;

  name?: string;
  person_name?: string;
  postal_code?: string;
  city?: City | string;
  street?: string;
  neighborhood?: string;
  number?: string;
  complement?: string;

  quotation?: string;
  proposal_number?: string;
  accept_code?: string;

  agency_percent: AgencyPercent;
  brokerage_percent: BrokeragePercent;
  payment_frequency: PaymentFrequency;
  accidental_death_cents: number;
  coverages: string;

  error_code?: string;
  error_screenshot?: string;

  constructor(q: Quotation) {
    this.agency_percent = q.agency_percent;
    this.brokerage_percent = q.brokerage_percent;
    this.payment_frequency = q.payment_frequency;
    this.accidental_death_cents = q.accidental_death_cents;
    this.coverages = q.coverages;
    this.accept_code = q.accept_code;
    this.bank = q.bank;
    this.bank_account = q.bank_account;
    this.bank_agency = q.bank_agency;
    this.birth_date = q.birth_date;
    this.city = q.city;
    this.complement = q.complement;
    this.cpf = q.cpf;
    this.created_at = q.created_at;
    this.email = q.email;
    this.error_code = q.error_code;
    this.error_screenshot = q.error_screenshot;
    this.id = q.id;
    this.name = q.name;
    this.neighborhood = q.neighborhood;
    this.number = q.number;
    this.person_name = q.person_name;
    this.phone_number = q.phone_number;
    this.postal_code = q.postal_code;
    this.processed_at = q.processed_at;
    this.quotation = q.quotation;
    this.proposal_number = q.proposal_number;
    this.sex = q.sex;
    this.status = q.status;
    this.street = q.street;
    this.updated_at = q.updated_at;
  }

  displayStatus(): string {
    switch (this.status) {
      case "PENDING":
        return "Pendente";
      case "ACCEPTED":
        return "Aceite digital concluído";
      case "PROCESSING":
        return "Processando";
      case "ERROR":
        return "Erro";
      case "CREATED_QUOTATION":
        return "Proposta criada";
      case "WAITING_CODE":
        return "Aguardando código";
      default:
        return "";
    }
  }

  displayProcessedAt(): string {
    return formatDateTime(this.processed_at);
  }

  displayPerson(): string {
    return this.person_name || this.name || '-';
  }

  displayCpf(): string {
    return formatCPF(this.cpf);
  }

  displayProposalNumber(): string {
    return this.proposal_number || '-';
  }

  displayQuotation(): string {
    return this.quotation || '-';
  }

  displayError(): string {
    switch (this.error_code) {
      case 'max_retries':
        return 'Número máximo de tentativas!';
      case 'not_updatable':
        return 'Já existe uma proposta finalizada para este CPF!';
      case 'validation_error':
        return 'Erro de validação, algum dos dados foi informado incorretamente!';
      case 'TimeoutException':
        return 'O navegador esperou demais para realizar uma ação!';
      case 'runtime_exception':
        return 'Erro de execução.';
      default:
        return `Erro desconhecido - ${this.error_code}`;
    }

  }
}
