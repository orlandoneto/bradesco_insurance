export function formatCurrency(value: string | number | null | undefined): string {
  const numericValue = Number(value);

  if (value === null || value === undefined || isNaN(numericValue)) {
    return '-';
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numericValue);
}
