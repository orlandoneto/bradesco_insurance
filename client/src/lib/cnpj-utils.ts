import {onlyDigits} from "@/lib/string-utils.ts";

export function formatCNPJ(cnpj: string): string {
  return onlyDigits(cnpj)
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})/, '$1-$2')
    .substring(0, 18);
}
