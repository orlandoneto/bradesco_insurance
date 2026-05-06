import {useQuery} from "@tanstack/react-query";
import {
  getBanks,
} from "@/lib/services/banks.service";

export const useBanks = () => useQuery({queryKey: ["banks"], queryFn: () => getBanks()});