import {ListResponse} from "@/models/api.models.ts";
import {api} from "@/lib/axios.ts";
import {City} from "@/models/cities.models.ts";

export const getCities = async (params: Record<string, string | undefined>): Promise<ListResponse<City>> => {
  return api.get("/v1/cities/", {
    params: {
      size: params.size ?? 1000,
      ...params
    }
  }).then((res) => res.data);
};