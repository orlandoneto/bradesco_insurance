import {useQuery} from "@tanstack/react-query";
import {getCep} from "@/lib/services/cep.service.ts";

export const useCep = (
  cep: string | undefined
) =>
  useQuery({queryKey: ["cep"], queryFn: () => getCep(cep), enabled: false});