import {useQuery} from "@tanstack/react-query";
import {getCoverages} from "@/lib/services/coverages.service.ts";

export const useGetCoverages = () => {
  return useQuery({
    queryKey: ['coverages'],
    queryFn: () => getCoverages(),
  });
};
