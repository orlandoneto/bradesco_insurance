export interface ListResponse<T> {
  results: T[];
  next: string | null;
  previous: string | null;
  count: number;
}