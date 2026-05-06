import {useQuery} from "@tanstack/react-query";
import {
  getCities,
} from "@/lib/services/cities.service";

export const useCities = (
  params: Record<string, string | undefined>,
) => useQuery({
  queryKey: ["cities"],
  queryFn: () => getCities(params),
  enabled: false,
});