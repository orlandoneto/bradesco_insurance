// src/hooks/api/loose-query-api.ts
import { useMutation } from "@tanstack/react-query";
import { fetchLooseQueryMock } from "@/lib/services/mock.service";

export const useLooseQuery = () => {
  return useMutation({
    mutationFn: ({ cpf }: { cpf: string }) => fetchLooseQueryMock(cpf),
  });
};
