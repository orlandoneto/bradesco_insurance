import {useQuery} from "@tanstack/react-query";
import {Period} from "@/models/stats.models.ts";
import {getStats} from "@/lib/services/stats.service.ts";

export const useGetStats = (period: Period) => {
  return useQuery({
    queryKey: ['stats', period],
    queryFn: () => getStats(period),
    refetchInterval: 10000,
    refetchIntervalInBackground: true,
  });
};
