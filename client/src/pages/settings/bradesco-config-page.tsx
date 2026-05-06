import {useEffect, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {bradescoConfigValidator} from '@/lib/validators/bradesco-config-validator';
import {toast} from 'sonner';
import {Card, CardContent, CardHeader, CardTitle, CardDescription} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {
  useCreateBradescoConfig,
  useGetFirstBradescoConfig,
  useUpdateBradescoConfig
} from "@/hooks/api/bradesco-config-api.ts";
import {useGetBradescoConfigPassword} from "@/hooks/api/bradesco-config-api.ts";
import {ErrorUtils} from "@/lib/errorUtils.ts";
import CpfInput from "@/components/forms/cpf-input.tsx";
import CnpjInput from "@/components/forms/cnpj-input.tsx";
import {Skeleton} from "@/components/ui/skeleton";
import {Eye, EyeOff} from "lucide-react";
import {Spinner} from "@/components/ui/spinner.tsx";
import {formatCPF} from "@/lib/cpf-utils.ts";
import {formatCNPJ} from "@/lib/cnpj-utils.ts";
import {BradescoPayload} from "@/models/bradesco-config.models.ts";
import {onlyDigits} from "@/lib/string-utils.ts";

export default function BradescoConfigPage() {
  const [editing, setEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {data: config, isLoading, refetch: refetchConfig} = useGetFirstBradescoConfig();
  const updateConfig = useUpdateBradescoConfig();
  const createConfig = useCreateBradescoConfig();
  const {
    data: password,
    isLoading: isLoadingPassword,
    refetch: refetchPassword
  } = useGetBradescoConfigPassword(config?.id || '', {
    enabled: !!config?.id
  });
  const form = useForm({
    resolver: zodResolver(bradescoConfigValidator),
    defaultValues: {cnpj: '', cpf: '', password: ''},
  });

  useEffect(() => {
    if (config) {
      form.reset({cnpj: formatCNPJ(config.cnpj), cpf: formatCPF(config.cpf), password: password?.password || ''});
    }
  }, [config, form, password]);

  const refetchAll = () => {
    void refetchConfig();
    void refetchPassword();
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload: Partial<BradescoPayload> = {
      cnpj: onlyDigits(values.cnpj),
      cpf: onlyDigits(values.cpf),
      password: values.password
    }
    if (config) {
      updateConfig.mutate({...payload, id: config.id}, {
        onSuccess: () => {
          toast.success('Configuração atualizada!');
          refetchAll();
        },
        onError: ErrorUtils.displayAxiosError,
        onSettled: () => {
          setEditing(false);
          setShowPassword(false);
        }
      });
    } else {
      createConfig.mutate(payload, {
        onSuccess: () => {
          toast.success('Configuração adicionada!');
          refetchAll();
        },
        onError: ErrorUtils.displayAxiosError,
        onSettled: () => {
          setEditing(false);
        }
      });
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-md mx-auto mt-8">
        <Skeleton className="h-8 w-48"/>
        <Skeleton className="h-6 w-full"/>
        <Skeleton className="h-6 w-full"/>
        <Skeleton className="h-6 w-full"/>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-md mx-auto mt-8">
      <Card>
        <CardHeader>
          <CardTitle>Configuração Bradesco</CardTitle>
          <CardDescription>Informe os dados para integração</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {config && !editing ? (
            <div className="space-y-2">
              <p><strong>CNPJ:</strong> {formatCNPJ(config.cnpj)}</p>
              <p><strong>CPF:</strong> {formatCPF(config.cpf)}</p>
              <p>
                <strong>Senha:</strong>{' '}
                {showPassword
                  ? (password?.password ?? '-')
                  : '••••••••••'}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    return !isLoading ? setShowPassword(!showPassword) : null;
                  }}
                  className="ml-2"
                >
                  {isLoadingPassword ? <Spinner/> : showPassword ? <EyeOff className="w-4 h-4"/> :
                    <Eye className="w-4 h-4"/>}
                </Button>
              </p>
              <Button variant="outline" onClick={() => setEditing(true)}>Editar</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col space-y-1">
                <label>CNPJ</label>
                <CnpjInput control={form.control} name="cnpj"
                           error={form.formState.errors.cnpj?.message}/>
              </div>

              <div className="flex flex-col space-y-1">
                <label>CPF</label>
                <CpfInput control={form.control} name="cpf"
                          error={form.formState.errors.cpf?.message}/>
              </div>

              <div className="flex flex-col space-y-1">
                <label>SENHA</label>
                <div className="flex items-center">
                  <Input
                    type={showPassword ? "text" : "password"}
                    {...form.register('password')}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="ml-2"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                  </Button>
                </div>
                {form.formState.errors.password &&
                    <span className="text-red-500 text-sm">{form.formState.errors.password.message}</span>}
              </div>

              <div className="flex space-x-2">

                <Button disabled={updateConfig.isPending || createConfig.isPending}
                        type="submit">
                  {updateConfig.isPending || createConfig.isPending ? (
                    <Spinner/>
                  ) : (
                    config ? 'Salvar' : 'Criar'
                  )}
                </Button>
                {config && <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>}
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
