import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigate} from 'react-router-dom';
import {Mail, Lock} from 'lucide-react';
import {toast} from 'sonner';

import {TLoginValidator, LoginValidator} from '@/lib/validators/auth-validator';
import {useLoginUser} from '@/hooks/api/auth-api';
import {useAuth} from '@/hooks/auth/useAuth';
import {ErrorUtils} from '@/lib/errorUtils';

import {Button} from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {FC} from "react";

export const LoginForm: FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const {mutate: loginUser, isPending} = useLoginUser();
  
  const form = useForm<TLoginValidator>({
    resolver: zodResolver(LoginValidator),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  
  const onSubmit = (data: TLoginValidator) => {
    loginUser(
      {username: data.email, password: data.password},
      {
        onSuccess: (res) => {
          auth.login(res.data.access);
          navigate('/app/quotations', {replace: true});
        },
        onError: (err) => {
          const errorMessage = ErrorUtils.getErrorMessage(err);
          toast.error('Falha no Login', {
            description: errorMessage || 'Verifique suas credenciais e tente novamente.',
          });
        },
      }
    );
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({field}) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"/>
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    className="pl-10"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({field}) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"/>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="pl-10"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </Form>
  );
}

export default LoginForm;