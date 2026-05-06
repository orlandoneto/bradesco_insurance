import {ListResponse} from "@/models/api.models.ts";
import {api} from "@/lib/axios.ts";
import {StateFederation} from "@/models/state-federations.models.ts";

export const getStateFederations = async (page_size?: number): Promise<ListResponse<StateFederation>> => {
  return api.get("/v1/state-federations/", {
    params: {
      size: page_size ?? 100
    }
  }).then((res) => res.data);
};