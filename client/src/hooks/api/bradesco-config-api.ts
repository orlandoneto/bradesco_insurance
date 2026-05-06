import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {
  createBradescoConfig,
  getFirstBradescoConfig,
  updateBradescoConfig,
  getBradescoConfigPassword
} from "@/lib/services/bradesco-config.service.ts";
import {BradescoPayload} from "@/models/bradesco-config.models.ts";


export const useGetFirstBradescoConfig = () => useQuery({
  queryKey: ["firstBradescoConfig"],
  queryFn: () => getFirstBradescoConfig(),
});

export const useCreateBradescoConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<BradescoPayload>) => createBradescoConfig(payload),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["firstBradescoConfig"],
    }),
  });
};

export const useUpdateBradescoConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<BradescoPayload>) => updateBradescoConfig(payload),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["firstBradescoConfig"],
    }),
  });
};

export const useGetBradescoConfigPassword = (id: string, options: {
  enabled: boolean;
}) => useQuery({
  queryKey: ["getBradescoConfigPassword"],
  enabled: options.enabled,
  queryFn: () => getBradescoConfigPassword(id),
});

