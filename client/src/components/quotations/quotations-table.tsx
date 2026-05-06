import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {Badge} from '@/components/ui/badge';
import {
  MoreHorizontal,
  Clock,
  Loader2,
  Check,
  BadgeCheck, Play, Trash2, Eye, XCircle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {Button} from '@/components/ui/button';
import {formatCPF} from '@/lib/cpf-utils';
import {Skeleton} from '@/components/ui/skeleton';
import {
  Card,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {cn} from '@/lib/utils';
import React, {useState} from "react";
import {Quotation} from "@/models/quotations.models.ts";
import {toast} from "sonner";
import {
  Dialog,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogContent
} from "@/components/ui/dialog.tsx";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip.tsx";

interface Props {
  quotations: Quotation[] | null;
  isLoading: boolean;
  isError: boolean;
  onDetailClick: (quotation: Quotation) => void;
  onProcessClick: (quotation: Quotation) => void;
  onAcceptClick: (quotation: Quotation) => void;
  onDeleteClick: (quotation: Quotation) => void;
}


const statusConfig: Record<
  string,
  { icon: React.ReactNode; className: string; label: string }
> = {
  PENDING: {
    icon: <Clock className="h-3.5 w-3.5"/>,
    className: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    label: 'Pendente',
  },
  PROCESSING: {
    icon: <Loader2 className="h-3.5 w-3.5 animate-spin"/>,
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400',
    label: 'Processando',
  },
  CREATED_QUOTATION: {
    icon: <Check className="h-3.5 w-3.5"/>,
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400',
    label: 'Proposta Criada',
  },
  ACCEPTED: {
    icon: <BadgeCheck className="h-3.5 w-3.5"/>,
    className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400',
    label: 'Aceita',
  },
  ERROR: {
    icon: <XCircle className="h-3.5 w-3.5"/>,
    className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400',
    label: 'Falhou',
  },
};

export default function QuotationsTable({
                                          quotations,
                                          isLoading,
                                          isError,
                                          onDetailClick,
                                          onAcceptClick,
                                          onProcessClick,
                                          onDeleteClick,
                                        }: Props) {
  if (isError) {
    return (
      <div className="text-center text-destructive py-8">
        Erro ao carregar os dados das propostas.
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({length: 5}).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full"/>
        ))}
      </div>
    );
  }
  
  if (!quotations || quotations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg text-center">
        <p className="text-lg font-medium">Nenhuma proposta encontrada</p>
        <p className="text-muted-foreground text-sm mt-1">
          Tente ajustar os filtros.
        </p>
      </div>
    );
  }
  
  return (
    <>
      <div className="hidden md:block border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>CPF</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Nº Proposta</TableHead>
              <TableHead>Cotação</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotations.map((quotation) => (
              <DesktopRow
                key={quotation.id}
                quotation={quotation}
                onProcessClick={onProcessClick}
                onDetailClick={onDetailClick}
                onAcceptClick={onAcceptClick}
                onDeleteClick={onDeleteClick}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="block md:hidden space-y-4">
        {quotations.map((quotation) => (
          <MobileCard
            key={quotation.id}
            quotation={quotation}
            onProcessClick={onProcessClick}
            onDetailClick={onDetailClick}
            onAcceptClick={onAcceptClick}
            onDeleteClick={onDeleteClick}
          />
        ))}
      </div>
    </>
  );
}


function getToolTip(quotation: Quotation) {
  if (quotation.status === 'ERROR') {
    return quotation.displayError();
  }
}

function DesktopRow({
                      quotation,
                      onDetailClick,
                      onAcceptClick,
                      onProcessClick,
                      onDeleteClick,
                    }: {
  quotation: Quotation
} & Omit<Props, 'quotations' | 'isLoading' | 'isError'>) {
  const config = statusConfig[quotation.status] ?? statusConfig.PENDING;
  const [showErrorImage, setShowErrorImage] = React.useState(false);
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  
  const tooltipText = getToolTip(quotation);
  
  return (
    <TableRow>
      <TableCell className="font-mono">{formatCPF(quotation.cpf)}</TableCell>
      <TableCell>{quotation.displayPerson()}</TableCell>
      <TableCell>{quotation.displayProposalNumber()}</TableCell>
      <TableCell>{quotation.displayQuotation()}</TableCell>
      <TableCell>{quotation.displayProcessedAt()}</TableCell>
      
      <TableCell>
        {quotation.status === 'ERROR' ? (
          <>
            <Tooltip delayDuration={150}>
              <TooltipTrigger asChild>
                <Badge
                  onClick={() => {
                    if (quotation.error_screenshot) setShowErrorImage(true);
                  }}
                  className={cn(
                    'gap-1.5 cursor-pointer select-none transition-all hover:opacity-90 hover:shadow-md',
                    config.className,
                    quotation.error_screenshot ? 'underline-offset-2 hover:underline' : ''
                  )}
                >
                  {config.icon}
                  {config.label}
                </Badge>
              </TooltipTrigger>
              {tooltipText && (
                <TooltipContent
                  side="top"
                  align="center"
                  className="max-w-xs bg-zinc-900 text-white text-sm p-3 rounded-md shadow-lg border border-zinc-700 leading-snug"
                >
                  <p>{tooltipText}</p>
                </TooltipContent>
              )}
            </Tooltip>
            
            <Dialog open={showErrorImage} onOpenChange={setShowErrorImage}>
              <DialogPortal>
                <DialogOverlay className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50"/>
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <div
                    className={cn(
                      "relative w-full h-full flex items-center justify-center",
                      "max-w-none max-h-none"
                    )}
                  >
                    <button
                      onClick={() => setShowErrorImage(false)}
                      className="absolute top-4 right-4 text-white hover:text-red-400 transition-colors"
                      aria-label="Fechar"
                    >
                      <XCircle className="h-8 w-8"/>
                    </button>
                    
                    {!imageLoaded && !imageError && (
                      <div className="flex flex-col items-center justify-center text-white/80">
                        <Loader2 className="h-10 w-10 animate-spin mb-2"/>
                        <p className="text-sm">Carregando imagem...</p>
                      </div>
                    )}
                    
                    {imageError && (
                      <div className="flex flex-col items-center justify-center text-center text-white">
                        <XCircle className="h-10 w-10 text-red-400 mb-2"/>
                        <p className="text-sm opacity-80">
                          Não foi possível exibir o screenshot. A imagem pode estar corrompida.
                        </p>
                      </div>
                    )}
                    
                    {!imageError && quotation.error_screenshot && (
                      <img
                        src={`data:image/png;base64,${quotation.error_screenshot}`}
                        alt="Screenshot do erro"
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageError(true)}
                        className={cn(
                          "max-w-[95vw] max-h-[95vh] object-contain rounded-md transition-transform duration-300",
                          "hover:scale-[1.01]",
                          !imageLoaded && "hidden"
                        )}
                      />
                    )}
                  </div>
                </div>
              </DialogPortal>
            </Dialog>
          
          </>
        ) : (
          <Badge className={cn('gap-1.5', config.className)}>
            {config.icon} {config.label}
          </Badge>
        )}
      </TableCell>
      
      <TableCell className="text-right">
        <ActionsMenu
          quotation={quotation}
          onDetailClick={onDetailClick}
          onDeleteClick={onDeleteClick}
          onProcessClick={onProcessClick}
          onAcceptClick={onAcceptClick}
        />
      </TableCell>
    </TableRow>
  );
}

function MobileCard({
                      quotation,
                      onDetailClick,
                      onAcceptClick,
                      onProcessClick,
                      onDeleteClick,
                    }: {
  quotation: Quotation;
} & Omit<Props, "quotations" | "isLoading" | "isError">) {
  const config = statusConfig[quotation.status] ?? statusConfig.PENDING;
  const [showImage, setShowImage] = useState(false);
  const hasErrorScreenshot =
    quotation.status === "ERROR" && !!quotation.error_screenshot;
  
  return (
    <>
      <Card className="shadow-sm border border-border">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-base font-semibold">
                {quotation.person_name ?? "Nome não disponível"}
              </CardTitle>
              <p className="text-sm text-muted-foreground font-mono">
                {formatCPF(quotation.cpf)}
              </p>
              <p className="text-sm text-muted-foreground">
                {quotation.quotation ?? "Sem cotação"}
              </p>
            </div>
            <ActionsMenu
              quotation={quotation}
              onDetailClick={onDetailClick}
              onDeleteClick={onDeleteClick}
              onProcessClick={onProcessClick}
              onAcceptClick={onAcceptClick}
            />
          </div>
        </CardHeader>
        
        <CardFooter className="flex flex-col gap-2">
          <div className="flex items-center justify-center gap-2 w-full">
            <Badge
              className={cn(
                "gap-1.5 w-full justify-center transition-colors",
                hasErrorScreenshot && "cursor-pointer hover:opacity-90",
                config.className
              )}
              onClick={() => {
                if (hasErrorScreenshot) setShowImage(true);
              }}
            >
              {config.icon} {config.label}
              {hasErrorScreenshot && (
                <Eye className="ml-1 h-3.5 w-3.5 opacity-70"/>
              )}
            </Badge>
          </div>
          
          {getToolTip(quotation) && (
            <div className="bg-muted/50 rounded-md px-3 py-2 text-xs text-center text-muted-foreground">
              {getToolTip(quotation)}
              {hasErrorScreenshot && (
                <span className="block mt-1 text-blue-600 dark:text-blue-400 font-medium">
                  Clique para visualizar o print
                </span>
              )}
            </div>
          )}
        </CardFooter>
      </Card>
      
      <Dialog open={showImage} onOpenChange={setShowImage}>
        <DialogContent
          className="max-w-[95vw] md:max-w-3xl h-[90vh] overflow-hidden flex flex-col"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Captura de erro</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 flex items-center justify-center bg-black/90 rounded-md overflow-auto">
            <img
              src={`data:image/png;base64,${quotation.error_screenshot}`}
              alt="Erro screenshot"
              className="object-contain max-h-full max-w-full"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}


function ActionsMenu({
                       quotation,
                       onDetailClick,
                       onAcceptClick,
                       onProcessClick,
                       onDeleteClick,
                     }: {
  quotation: Quotation
} & Omit<Props, 'quotations' | 'isLoading' | 'isError'>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Abrir menu</span>
          <MoreHorizontal className="h-4 w-4"/>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="space-y-2">
        <DropdownMenuItem disabled={true} onClick={() => onDetailClick(quotation)}>
          <Eye className="mr-2 h-4 w-4"/>
          Detalhar
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => {
          switch (quotation.status) {
            case "PROCESSING": {
              return toast.warning('Proposta já em processamento!');
            }
            case "CREATED_QUOTATION": {
              return toast.warning('A proposta já foi criada!');
            }
            case "ACCEPTED": {
              return toast.warning('A proposta já foi aceita!');
            }
            case 'ERROR':
            case "PENDING": {
              return onProcessClick(quotation);
            }
            default: {
              return toast.warning('Não é possível processar esta proposta!');
            }
          }
        }}>
          <Play className="mr-2 h-4 w-4"/>
          Processar
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => {
          if (quotation.status === 'CREATED_QUOTATION' || quotation.status === 'WAITING_CODE') {
            onAcceptClick(quotation);
          } else {
            toast.warning('Aguarde o processamento da proposta antes do aceite digital!');
          }
        }}>
          <Check className="mr-2 h-4 w-4"/>
          
          Aceite digital
        </DropdownMenuItem>
        
        <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/40"
                          onClick={() => onDeleteClick(quotation)}>
          <Trash2 className="mr-2 h-4 w-4"/>
          
          Excluir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


