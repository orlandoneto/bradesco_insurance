import {useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardHeader, CardTitle, CardDescription} from "@/components/ui/card";
import {useLooseQuery} from "@/hooks/api/loose-query-api";
import ResultCard from "@/components/loose-query/result-card";
import CpfInput from "@/components/forms/cpf-input";
import {Skeleton} from "@/components/ui/skeleton.tsx";
import {AlertCircle} from "lucide-react";

const schema = z.object({
  cpf: z.string().regex(/^\d{11}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "CPF inválido (use 11 dígitos)"),
});

type FormValues = z.infer<typeof schema>;

export default function LooseQueryPage() {
  const {control, handleSubmit, formState} = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {cpf: ""},
  });
  
  const {errors, isSubmitting, isSubmitted} = formState;
  
  const mutation = useLooseQuery();
  
  const onSubmit = async (values: FormValues) => {
    const cleaned = values.cpf.replace(/\D/g, "");
    mutation.mutate({cpf: cleaned});
  };
  
  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-semibold">Consulta avulsa de conta bancária</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Consulta rápida</CardTitle>
          <CardDescription>Insira o CPF e pressione pesquisar.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-3 items-start">
            <CpfInput control={control} name="cpf" error={isSubmitted ? errors.cpf?.message : undefined}/>
            
            <div className="flex items-stretch gap-2">
              <Button type="submit" disabled={mutation.isPending || isSubmitting}>
                {mutation.isPending ? "Pesquisando..." : "Pesquisar"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => mutation.reset()}>
                Limpar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <div>
        {mutation.isError && (
          <Card className="border border-red-300 bg-red-50">
            <CardHeader className="flex flex-row items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600"/>
              <div>
                <CardTitle className="text-red-700">Erro na consulta</CardTitle>
                <CardDescription className="text-red-500">
                  Não foi possível obter os dados.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="text-sm text-red-600">
                {(mutation.error as Error)?.message || "Erro desconhecido"}
              </p>
              <Button
                variant="destructive"
                onClick={() => mutation.reset()}
                className="self-start"
              >
                Tentar novamente
              </Button>
            </CardContent>
          </Card>
        )}
        
        
        {mutation.isPending && (
          <Card className="mt-6">
            <CardHeader>
              <Skeleton className="h-6 w-40"/>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full"/>
              <Skeleton className="h-4 w-5/6"/>
              <Skeleton className="h-4 w-4/6"/>
              <Skeleton className="h-4 w-3/6"/>
              <Skeleton className="h-4 w-2/6"/>
            </CardContent>
          </Card>
        )}
        
        {mutation.isSuccess && mutation.data && (
          <ResultCard data={mutation.data}/>
        )}
        
        {!mutation.isPending && !mutation.isSuccess && !mutation.isError && (
          <div className="text-sm text-muted-foreground">Nenhuma busca realizada.</div>
        )}
      </div>
    </div>
  );
}
