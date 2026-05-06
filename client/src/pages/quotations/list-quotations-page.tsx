import {useState} from "react";
import {
  useDeleteErrorQuotations,
  useDeleteQuotation,
  useExportQuotations,
  useProcessQuotation,
  useQuotations
} from "@/hooks/api/quotations-api";
import PaginationControls from "@/components/ui/pagination-controls.tsx";

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import QuotationsTable from "@/components/quotations/quotations-table.tsx";
import QuotationsFilter from "@/components/quotations/quotations-filter.tsx";
import {getParams} from "@/lib/param-utils.ts";
import {Quotation} from "@/models/quotations.models.ts";
import {toast} from "sonner";
import {ErrorUtils} from "@/lib/errorUtils.ts";
import {Link} from "react-router-dom";
import {Button} from "@/components/ui/button.tsx";

import ConfirmationDialog from "@/components/ui/confirmation-dialog.tsx";
import {formatCPF} from "@/lib/cpf-utils.ts";
import AcceptQuotationDialog from "@/components/quotations/accept-quotation-dialog.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";

const PAGE_SIZE = 10;

type ConfirmAction = {
  title: string;
  description: string;
  confirmLabel?: string;
  isLoading?: boolean;
  variant?: "default" | "destructive";
  onConfirm: () => void;
};

export default function ListQuotationsPage() {
  const [filters, setFilters] = useState({page: 1, size: PAGE_SIZE});
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  
  const [confirmDialog, setConfirmDialog] = useState<ConfirmAction | null>(null);
  const deleteQuotation = useDeleteQuotation();
  const exportQuotations = useExportQuotations();
  const deleteErrors = useDeleteErrorQuotations();
  const processQuotation = useProcessQuotation();
  const {data, isLoading, isError, refetch} = useQuotations(getParams(filters));
  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;
  
  
  const handleFilter = (newFilters: Record<string, string | number>) => {
    setFilters({...newFilters, page: 1, size: PAGE_SIZE});
  };
  
  const handlePageChange = (newPage: number) => {
    setFilters((prev) => ({...prev, page: newPage}));
  };
  
  const handleOnProcess = (p: Quotation) => {
    setConfirmDialog({
      title: "Processar proposta",
      description: `Deseja realmente processar a proposta para o CPF ${formatCPF(p.cpf)}?`,
      confirmLabel: "Processar",
      variant: "default",
      onConfirm: () => {
        processQuotation.mutate(
          {
            id: p.id
          },
          {
            onSuccess: () => {
              p.status = "PROCESSING";
              toast.message("Proposta em processamento!");
            },
            onError: ErrorUtils.displayAxiosError,
          }
        );
        setConfirmDialog(null);
      },
    });
  };
  
  const markDialogAsLoading = (isLoading: boolean) => {
    setConfirmDialog((prev) => prev ? {...prev, isLoading} : prev);
  }
  
  const performExport = () => {
    exportQuotations.mutate(getParams(filters), {
      onSuccess: () => {
        toast.success('Dados exportados com sucesso!');
      },
      onError: ErrorUtils.displayAxiosError,
    });
  }
  
  const performClean = () => {
    deleteErrors.mutate(undefined, {
      onSuccess: (res: Quotation[]) => {
        if (res.length === 0) {
          toast.info('Nenhuma proposta removida!');
        } else if (res.length === 1) {
          toast.info('Uma proposta removida!');
        } else {
          toast.info(`${res.length} propostas removidas!`)
        }
      }
    });
  }
  
  const handleOnDelete = (p: Quotation) => {
    setConfirmDialog({
      title: "Excluir proposta",
      description: `Tem certeza que deseja excluir a proposta do CPF ${formatCPF(p.cpf)}? Essa ação não poderá ser desfeita.`,
      confirmLabel: "Excluir",
      variant: "destructive",
      onConfirm: () => {
        markDialogAsLoading(true);
        deleteQuotation.mutate(p.id, {
          onSuccess: () => {
            toast.success("Proposta excluída com sucesso!");
            setConfirmDialog(null);
          },
          onError: (err) => {
            ErrorUtils.displayAxiosError(err);
            markDialogAsLoading(false);
          },
        });
      },
    });
  };
  
  const handleDeleteErrors = () => {
    setConfirmDialog({
      title: "Remover propostas",
      description: `Tem certeza que deseja remover todas as propostas com ERRO? Essa ação não poderá ser desfeita.`,
      confirmLabel: "Excluir",
      variant: "destructive",
      onConfirm: () => {
        markDialogAsLoading(true);
        performClean();
        setConfirmDialog(null);
      },
    });
  };
  
  const handleOnAccept = (q: Quotation) => {
    setAcceptingId(q.id);
  };
  
  const handleTerminal = (status: string | undefined) => {
    if (status === "ACCEPTED") {
      toast.success("Proposta aceita com sucesso!");
    } else if (status === "ERROR") {
      toast.error("Processo falhou. Verifique os detalhes.");
    } else if (status === "CREATED_QUOTATION") {
      toast("Processo expirado.");
    }
    void refetch()
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Listagem de Propostas</h1>
        
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            <Button
              variant="destructive"
              onClick={() => handleDeleteErrors()}
              disabled={deleteErrors.isPending}
            >
              {deleteErrors.isPending ? <Spinner/> : "Remover propostas"}
            </Button>
            
            <Button
              variant="secondary"
              onClick={() => performExport()}
              disabled={exportQuotations.isPending}
            >
              {exportQuotations.isPending ? <Spinner/> : "Exportar dados"}
            </Button>
            
            <Link to={`/app/quotations/new`}>
              <Button variant="default">Nova Proposta</Button>
            </Link>
          </div>
        </div>
      </div>
      
      <QuotationsFilter onFilterChange={handleFilter} isFiltering={isLoading}/>
      
      <Card>
        <CardHeader>
          <CardTitle>Propostas</CardTitle>
          <CardDescription>Acompanhe suas propostas.</CardDescription>
        </CardHeader>
        
        <CardContent className="overflow-x-auto">
          <>
            <QuotationsTable
              quotations={data?.results || null}
              isLoading={isLoading}
              isError={isError}
              onDetailClick={(o) => console.log(o)}
              onDeleteClick={handleOnDelete}
              onAcceptClick={handleOnAccept}
              onProcessClick={handleOnProcess}
            />
            {data && data.results.length > 0 && (
              <PaginationControls
                currentPage={filters.page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        </CardContent>
      </Card>
      
      {/* 🔁 Dialog único e genérico */}
      {confirmDialog && (
        <ConfirmationDialog
          open={!!confirmDialog}
          title={confirmDialog.title}
          description={confirmDialog.description}
          confirmLabel={confirmDialog.confirmLabel}
          variant={confirmDialog.variant}
          onConfirm={confirmDialog.onConfirm}
          isLoading={confirmDialog.isLoading}
          onCancel={() => setConfirmDialog(null)}
        />
      )}
      
      {acceptingId && (
        <AcceptQuotationDialog
          open={!!acceptingId}
          quotationId={acceptingId}
          onClose={() => setAcceptingId(null)}
          onTerminal={handleTerminal}
        />
      )}
    </div>
  );
}
