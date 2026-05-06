export interface BradescoConfig {
  id: string;
  cnpj: string;
  cpf: string;
  created_at: string;
  updated_at: string;
}

export interface BradescoPayload {
  id: string;
  cnpj: string;
  cpf: string;
  password: string;
}