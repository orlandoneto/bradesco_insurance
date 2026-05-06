import {LoginPayload, LoginResponse} from "@/models/auth.models.ts";
import {AxiosResponse} from "axios";
import {api} from "../axios.ts";

export const loginUser = async (payload: LoginPayload): Promise<AxiosResponse<LoginResponse>> => {
  return api.post('/v1/auth/token/', payload);
};
