export function onlyDigits(val: string): string {
  if (!val) {
    return val;
  }
  return val.replace(/\D/g, '');
}