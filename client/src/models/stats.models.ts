export type Stats = {
  total: number;
  pending: number;
  processing: number;
  created_quotation: number;
  accepted: number;
};

export type StatsResponse = {
  stats: Stats;
};

export type Period = 'today' | 'week' | 'month' | 'all';

