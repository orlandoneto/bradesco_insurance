import * as z from 'zod';

export const bradescoConfigValidator = z.object({
  cnpj: z.string().min(18, {
    error: "CNPJ deve ter 18 caracteres"
  }).max(18),
  cpf: z.string().min(14, {
    error: "CPF deve ter 14 caracteres"
  }).max(14),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

