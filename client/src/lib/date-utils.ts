export const formatDateTime = (d: string) => {
  if (!d) return '-';
  try {
    return new Date(d).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'medium',
    }).replace(',', '');
  } catch {
    return '-';
  }
}