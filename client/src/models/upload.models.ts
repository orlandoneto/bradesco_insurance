export type AgencyPercent = (
  '0,00' |
  '0,01' |
  '10,00' |
  '20,00' |
  '30,00' |
  '40,00' |
  '50,00' |
  '100,00' |
  '120,00' |
  '150,00'
  );

export type PaymentFrequency = 'M' | 'Y';

export type BrokeragePercent = (
  '0,01' |
  '10,00' |
  '20,00' |
  '30,00' |
  '40,00' |
  '50,00'
  );

export interface ReadedFile {
  file: File | null;
  rows: unknown[];
}

export interface UploadConfig {
  paymentFrequency: PaymentFrequency;
  agencyPercent: AgencyPercent;
  brokeragePercent: BrokeragePercent;
  accidentalDeath: number;
  coverages: string;
}
