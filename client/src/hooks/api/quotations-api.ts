import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {Quotation} from "@/models/quotations.models.ts";
import {
  acceptQuotation,
  createQuotation,
  deleteQuotation, getAllQuotations,
  getQuotation,
  getQuotations,
  processQuotation,
  updateQuotation
} from "@/lib/services/quotations.service.ts";

export const useQuotations = (
  params: Record<string, string | number>
) => useQuery({
  queryKey: ["quotations", params], // <- chave depende dos filtros
  queryFn: () => getQuotations(params),
});

export const useQuotation = (id: string, enabled: boolean) => useQuery({
  queryKey: ["quotation", id],
  queryFn: () => getQuotation(id),
  enabled: enabled,
  placeholderData: (prev) => prev,
  staleTime: 5 * 1000,
});

export const useCreateQuotation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Quotation>) => createQuotation(payload),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["quotations"],
    }),
  });
};

export const useUpdateQuotation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({id, payload}: { id: string; payload: Partial<Quotation> }) => updateQuotation(id, payload),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["quotations"],
    }),
  });
};

export const useProcessQuotation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({id}: { id: string }) => processQuotation(id),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["quotations"],
    }),
  });
};

export const useAcceptQuotation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({id}: { id: string }) => acceptQuotation(id),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["quotations"],
    }),
  });
};

export const useDeleteQuotation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteQuotation(id),
    onSuccess: () => queryClient.invalidateQueries({
      queryKey: ["quotations"],
    }),
  });
};

export const useAllQuotations = (
  params: Record<string, string | number>
) => useQuery({
  queryKey: ["AllQuotations", params], // <- chave depende dos filtros
  queryFn: () => getAllQuotations(params),
});

function escapeCsv(row: string) {
  if (row.includes(',')) {
    if (row.includes('"')) {
      return `"${row.replace('"', "\"")}"`
    }
    return `"${row}"`
  }
  return row;
}


function convertToCSV(rows: Quotation[]) {
  const headers = [
    'CPF', 'Nome', 'Nº Proposta', 'Cotação', 'Status', 'Data de criação'
  ]
  const csv = [];
  csv.push(headers.join(","));
  
  for (const row of rows) {
    const values = [
      escapeCsv(row.displayCpf()),
      escapeCsv(row.displayPerson()),
      escapeCsv(row.displayProposalNumber()),
      escapeCsv(row.displayQuotation()),
      escapeCsv(row.displayStatus() + (row.status === 'ERROR' ? ' - ' + row.displayError() : '')),
      escapeCsv(row.displayProcessedAt()),
    ]
    csv.push(values.join(","));
  }
  
  return csv.join("\n");
}

function downloadCSV(data: Quotation[]) {
  const csv = convertToCSV(data);
  const blob = new Blob([csv], {type: "text/csv;charset=utf-8"});
  const url = window.URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = `Propostas_${Date.now()}.csv`;
    a.click();
  } finally {
    window.URL.revokeObjectURL(url);
  }
}

export function useDeleteErrorQuotations() {
  return useMutation({
    mutationFn: async () => {
      const data = (await getAllQuotations({status: 'ERROR'})).results || [];
      for (const q of data) {
        await deleteQuotation(q.id);
      }
      return data;
    },
  });
}

export function useExportQuotations() {
  return useMutation({
    mutationFn: async (
      params: Record<string, string | number>
    ) => {
      const data = await getAllQuotations(params);
      downloadCSV(data.results);
    },
  });
}