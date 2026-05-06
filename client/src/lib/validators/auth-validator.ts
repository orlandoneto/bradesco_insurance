import {z} from "zod";

export const LoginValidator = z.object({
  email: z.email({error: 'Por favor, insira um e-mail válido'}),
  password: z.string().min(6, {message: "A senha deve ter no mínimo 6 caracteres."}),
});

// Extrai o tipo TypeScript do esquema para usar no nosso formulário
export type TLoginValidator = z.infer<typeof LoginValidator>;
