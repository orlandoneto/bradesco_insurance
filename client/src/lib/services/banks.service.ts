import {ListResponse} from "@/models/api.models.ts";
import {Bank} from "@/models/banks.models.ts";
import {api} from "@/lib/axios.ts";

export const getBanks = async (page_size?: number): Promise<ListResponse<Bank>> => {
  return api.get("/v1/banks/", {
    params: {
      size: page_size ?? 1000
    }
  }).then((res) => res.data);
};