import {useMutation} from "@tanstack/react-query";
import {loginUser} from "@/lib/services/auth.service.ts";
import {LoginPayload} from "@/models/auth.models.ts";

export const useLoginUser = () => {
  return useMutation({
    mutationFn: (payload: LoginPayload) => loginUser(payload),
  });
};