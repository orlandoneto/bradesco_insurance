import {useQuery} from "@tanstack/react-query";
import {
  getStateFederations,
} from "@/lib/services/state-federations.service";

export const useStateFederations = () => useQuery({
  queryKey: ["state-federations"],
  queryFn: () => getStateFederations()
});