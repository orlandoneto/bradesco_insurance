import {ListResponse} from "@/models/api.models.ts";
import {BradescoConfig, BradescoPayload} from "@/models/bradesco-config.models.ts";
import {api} from "@/lib/axios.ts";

export const getBradescoConfigs = async (): Promise<ListResponse<BradescoConfig>> => {
  return api.get("/v1/bradesco-configs/").then((res) => res.data);
};

export const getFirstBradescoConfig = async (): Promise<BradescoConfig | null> => {
  return await getBradescoConfigs().then((data) => data.results.length ? data.results[0] : null);
};

export const getBradescoConfigPassword = async (id: string): Promise<{ password: string }> => {
  return api.get(`/v1/bradesco-configs/${id}/password/`).then((res) => res.data);
};

export const createBradescoConfig = async (payload: Partial<BradescoPayload>): Promise<BradescoConfig> => {
  return api.post("/v1/bradesco-configs/", payload).then((res) => res.data);
};

export const updateBradescoConfig = async (payload: Partial<BradescoPayload>): Promise<BradescoConfig> => {
  return api.patch(`/v1/bradesco-configs/${payload.id}/`, payload).then((res) => res.data);
};