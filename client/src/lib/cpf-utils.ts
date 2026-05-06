import {onlyDigits} from "@/lib/string-utils.ts";

export function formatCPF(cpf: string): string {
  return onlyDigits(cpf)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .substring(0, 14);
}
