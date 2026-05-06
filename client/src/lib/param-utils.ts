export const getParams = (p: Record<string, string | number | undefined | null>): Record<string, string | number> => {
  const record: Record<string, string | number> = {};
  
  Object.keys(p).forEach((key) => {
    const value = p[key];
    if (value !== null && value !== undefined && value !== '') {
      record[key] = value;
    }
  });
  
  return record;
}