import {StatsResponse, Period} from "@/models/stats.models.ts";
import {api} from "@/lib/axios.ts";

export const getStats = async (period: Period): Promise<StatsResponse> => {
  return api.get('/v1/stats/', {
    params: {period},
  }).then(res => res.data);
};
