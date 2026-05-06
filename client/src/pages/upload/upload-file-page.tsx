import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import FileUploadZone from '@/components/upload/file-upload-zone';
import UploadConfigForm from '@/components/upload/upload-config-form.tsx';
import {toast} from 'sonner';
import {useState} from "react";
import {ReadedFile, UploadConfig} from "@/models/upload.models.ts";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert.tsx";
import {Info, CheckCircle2, XCircle} from "lucide-react";
import {useCreateQuotation} from "@/hooks/api/quotations-api.ts";
import pLimit from "p-limit";
import {Progress} from "@/components/ui/progress";
import {Quotation} from "@/models/quotations.models.ts";
import {onlyDigits} from "@/lib/string-utils.ts";

const defaultConfig: UploadConfig = {
  paymentFrequency: 'M',
  agencyPercent: '150,00',
  brokeragePercent: '50,00',
  accidentalDeath: 20618000,
  coverages: 'Assistência Pet Essencial;Assistência Cesta Básica (6 x 200,00);Assistência Segunda Opinião Médica Internacional;Assistência Proteção Pessoal;Assistência Residencial Básica;Assistência Motorista Amigo'
};

export default function UploadFilePage() {
  const [uploading, setUploading] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number }>({current: 0, total: 0});
  const [summary, setSummary] = useState<{ success: number; fail: number } | null>(null);

  const createQuotation = useCreateQuotation();
  const [config, setConfig] = useState<UploadConfig>(defaultConfig);

  const parseDate = (date: string) => {
    if (date.length === 10 && (date.match(/-/g) || []).length === 2) {
      return date;
    } else if (date.length === 10 && (date.match(/\//g) || []).length === 2) {
      const parts = date.split("/");
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    throw new Error(`Invalid date ${date}`);
  }

  const mapRowToQuotation = (row: never): Partial<Quotation> => ({
    cpf: row['cpf'] as string,
    status: 'PENDING',
    birth_date: parseDate(row['data de nascimento']),
    bank: row['banco'] || '237',
    bank_agency: row['agencia'],
    bank_account: row['conta'],
    phone_number: row['telefone'],
    email: row['email'],
    sex: row['sexo'],
    name: row['nome'] || '',
    postal_code: onlyDigits(row['cep']),
    street: row['logradouro'] || '',
    neighborhood: row['bairro'] || '',
    number: row['numero'],
    complement: row['complemento'] || '',
    city: row['cidade'] || '',

    agency_percent: config.agencyPercent || '150,00',
    brokerage_percent: config.brokeragePercent || '50,00',
    payment_frequency: config.paymentFrequency || 'M',
    accidental_death_cents: config.accidentalDeath || 20618000,
    coverages: config.coverages
  });

  const handleUpload = async (data: ReadedFile) => {
    const total = data.rows.length;
    let successCount = 0;
    let failCount = 0;

    setSummary(null);
    setProgress({current: 0, total});
    setUploading(true);
    toast.info('Processando registros...');

    const limit = pLimit(5);

    await Promise.all(
      data.rows.map((row) =>
        limit(async () => {
          try {
            const quotation = mapRowToQuotation(row as never);
            await createQuotation.mutateAsync(quotation);
            successCount++;
          } catch {
            failCount++;
          } finally {
            setProgress((prev) => ({...prev, current: prev.current + 1}));
          }
        })
      )
    );

    setUploading(false);
    setSummary({success: successCount, fail: failCount});
    toast.success(`Processamento concluído: ${successCount} sucesso(s), ${failCount} falha(s).`);
  };

  const percent = progress.total > 0 ? (progress.current / progress.total) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload de CPFs</CardTitle>
          <CardDescription>
            Envie um arquivo CSV ou Excel (.csv, .xlsx) para processamento em massa de clientes.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <FileUploadZone onUpload={handleUpload} isUploading={uploading}/>

          <UploadConfigForm value={config} onChange={setConfig}/>

          {uploading && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground text-center">
                Enviando {progress.current} de {progress.total} registros ({percent.toFixed(0)}%)
              </p>
              <Progress value={percent} className="h-2"/>
            </div>
          )}

          {summary && (
            <div className="flex flex-col items-center gap-2 mt-4">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="h-5 w-5"/>
                <span>Sucesso: {summary.success}</span>
              </div>
              {summary.fail > 0 && (
                <div className="flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5"/>
                  <span>Erros: {summary.fail}</span>
                </div>
              )}
            </div>
          )}

          <Alert className="border-blue-200 bg-blue-50">
            <Info className="h-5 w-5 text-blue-500"/>
            <AlertTitle>Formato esperado do arquivo</AlertTitle>
            <AlertDescription>
              <div className="mt-2 space-y-3 text-sm text-gray-700">
                <p>O arquivo deve conter obrigatoriamente as seguintes colunas:</p>
                <ul className="list-disc ml-6 space-y-1">
                  <li><strong>CPF</strong></li>
                  <li><strong>Sexo (M ou F)</strong></li>
                  <li><strong>Telefone</strong></li>
                  <li><strong>Email</strong></li>
                  <li><strong>Data de Nascimento</strong></li>
                  <li><strong>Agencia</strong></li>
                  <li><strong>Conta</strong></li>
                </ul>
                <p className="mt-3">As seguintes colunas são <strong>opcionais</strong>:</p>
                <ul className="list-disc ml-6 space-y-1">
                  <li><strong>CEP</strong></li>
                  <li><strong>Número</strong></li>
                  <li>
                    <strong>Logradouro</strong>, <strong>Bairro</strong> — usados caso o CEP seja inválido.
                  </li>
                  <li><strong>Complemento</strong></li>
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
