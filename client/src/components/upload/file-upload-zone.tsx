import {useState, useCallback} from 'react';
import {useDropzone, FileRejection} from 'react-dropzone';
import {Loader2, FileUp, FileCheck2, XCircle} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {toast} from 'sonner';
import {isValidCPF} from '@/lib/validators/cpf-validator';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import {keysToLower} from "@/lib/object-utils.ts";
import {ReadedFile} from "@/models/upload.models.ts";
import pLimit from "p-limit";
import {getCep} from "@/lib/services/cep.service.ts";
import {onlyDigits} from "@/lib/string-utils.ts";


interface Props {
  onUpload: (data: ReadedFile) => void;
  isUploading: boolean;
}

export default function FileUploadZone({onUpload, isUploading}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setValidating] = useState<boolean>(false);
  
  const isValidPhone = (phone: string) => {
    return phone && (phone.length === 10 || phone.length === 11)
  }
  
  const isValidSex = (sex: string) => {
    return sex === 'M' || sex == 'F';
  }
  
  const validateFileContent = async (selectedFile: File): Promise<ReadedFile> => {
    toast.info('Iniciando validação, aguarde!');
    setValidating(true);
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          let rows: unknown[];
          
          if (selectedFile.name.endsWith('.csv')) {
            const parsed = Papa.parse(data as string, {header: true, skipEmptyLines: true});
            rows = parsed.data;
          } else {
            const workbook = XLSX.read(data, {type: 'binary'});
            const sheetName = workbook.SheetNames[0];
            rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
          }
          
          if (!rows.length) {
            return reject('O arquivo está vazio.');
          }
          
          const headers = Object.keys(rows[0] as object).map(h => h.toLowerCase());
          const required = ['cpf', 'telefone', 'email', 'data de nascimento', 'agencia', 'sexo', 'conta'];
          
          for (const col of required) {
            if (!headers.includes(col.toLowerCase())) {
              return reject(`A coluna obrigatória '${col}' não foi encontrada.`);
            }
          }
          
          
          const normalizedRows = rows.map(r => keysToLower(r as object));
          
          for (let i = 0; i < normalizedRows.length; i++) {
            const row = normalizedRows[i];
            if (!isValidCPF(row.cpf)) {
              return reject(`CPF inválido na linha ${i + 2}: ${row.cpf}`);
            }
            if (!isValidPhone(row.telefone)) {
              return reject(`Telefone inválido na linha ${i + 2}: ${row.phone}. O telefone deve possuir 10 ou 11 dígitos`);
            }
            if (!isValidSex(row.sexo)) {
              return reject(`Sexo inválido na linha ${i + 2}: ${row.sexo}. O sexo deve ser M ou F`);
            }
            if (!row.numero) {
              return reject(`Número do endereço não informado na linha ${i + 2}`);
            }
            if (!row.cep) {
              return reject(`CEP não informado na linha ${i + 2}`);
            }
          }
          
          const limit = pLimit(5);
          const enriched = await Promise.all(
            normalizedRows.map(row =>
              limit(async () => {
                if (row.cep) {
                  const viaCepData = await getCep(onlyDigits(row.cep).padStart(8, '0'));
                  if (!viaCepData || viaCepData.erro === 'true') {
                    return row;
                  }
                  row.cep = viaCepData.cep;
                  row.logradouro = row.logradouro || viaCepData.logradouro;
                  row.bairro = row.bairro || viaCepData.bairro;
                  row.cidade = viaCepData.ibge;
                  row.uf = viaCepData.uf;
                }
                return row;
              })
            )
          );
          
          const rowsToUse = []
          for (let i = 0; i < enriched.length; i++) {
            const row = enriched[i];
            if (!row.logradouro) {
              console.warn(`Logradouro não informado na linha ${i + 2}: ${JSON.stringify(row)}`);
              continue
            }
            if (!row.bairro) {
              console.warn(`Bairro não informado na linha ${i + 2}: ${JSON.stringify(row)}`);
              continue;
            }
            rowsToUse.push(row);
          }
          
          const result: ReadedFile = {
            file: selectedFile,
            rows: rowsToUse,
          };
          
          resolve(result);
          setValidating(false);
        } catch (e) {
          console.error(e);
          reject('Falha ao processar o arquivo. Verifique o formato ou o conteúdo.');
          setValidating(false);
        }
      };
      
      if (selectedFile.name.endsWith('.csv')) reader.readAsText(selectedFile);
      else reader.readAsArrayBuffer(selectedFile);
    });
  };
  
  const onDrop = useCallback((acceptedFiles: File[], fileRejections: FileRejection[]) => {
    setError(null);
    setFile(null);
    
    if (fileRejections.length > 0) {
      setError('Arquivo inválido. Apenas arquivos .csv e .xlsx são permitidos.');
      return;
    }
    
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);
  
  const handleUpload = async () => {
    if (!file) return;
    setError(null);
    
    try {
      const result = await validateFileContent(file);
      toast.success('Arquivo validado!');
      onUpload(result);
      setFile(null);
    } catch (validationError: unknown) {
      setError(validationError!.toString());
      toast.error(validationError!.toString());
    }
  };
  
  const {getRootProps, getInputProps, isDragActive} = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
  });
  
  return (
    <div className="flex flex-col gap-4">
      <div
        {...getRootProps()}
        className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
          isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
        } ${error ? 'border-destructive' : ''}`}
      >
        <input {...getInputProps()} />
        <FileUp className="w-10 h-10 text-muted-foreground mb-4"/>
        <p className="text-center text-muted-foreground">
          {isDragActive ? 'Solte o arquivo aqui' : 'Arraste e solte o arquivo ou clique para selecionar'}
        </p>
        <p className="text-xs text-muted-foreground mt-1">CSV, XLSX ou XLS</p>
      </div>
      
      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <XCircle className="w-4 h-4"/>
          <span>{error}</span>
        </div>
      )}
      
      {file && !error && (
        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-3">
            <FileCheck2 className="w-6 h-6 text-green-500"/>
            <div>
              <p className="font-medium text-sm">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <Button onClick={handleUpload} disabled={isUploading || isValidating}>
            {(isUploading || isValidating) && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
            Validar e Enviar
          </Button>
        </div>
      )}
    </div>
  );
}