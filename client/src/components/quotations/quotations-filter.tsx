import {useEffect, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {format, startOfWeek, startOfMonth, endOfMonth, subMonths, startOfDay, endOfDay} from 'date-fns';
import {ptBR} from 'date-fns/locale';

import {Form, FormControl, FormField, FormItem, FormLabel} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Button} from '@/components/ui/button';
import {Card, CardContent} from '@/components/ui/card';
import {Calendar} from '@/components/ui/calendar';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {Search, X, Calendar as CalendarIcon} from 'lucide-react';
import {formatCPF} from '@/lib/cpf-utils';
import {isValidCPF} from '@/lib/validators/cpf-validator';
import {cn} from '@/lib/utils';
import {DateRange} from 'react-day-picker';
import {onlyDigits} from "@/lib/string-utils.ts";

const filterSchema = z.object({
  cpf: z.string().optional().refine(val => !val || isValidCPF(val), {message: 'CPF inválido.'}),
  status: z.string().optional(),
  dateRange: z.custom<DateRange>().optional(),
});

export type QuotationFilterValues = z.infer<typeof filterSchema> & {
  created_at__gte?: string;
  created_at__lte?: string;
};

interface Props {
  onFilterChange: (filters: Omit<QuotationFilterValues, 'dateRange'>) => void;
  isFiltering: boolean;
}

export default function QuotationsFilter({onFilterChange, isFiltering}: Props) {
  const [period, setPeriod] = useState<string>('all');
  
  const form = useForm<QuotationFilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      cpf: '',
      status: '',
      dateRange: undefined,
    },
  });
  
  useEffect(() => {
    const today = new Date();
    let from: Date | undefined;
    let to: Date | undefined = endOfDay(today);
    
    switch (period) {
      case 'today':
        from = startOfDay(today);
        break;
      case 'this_week':
        from = startOfWeek(today, {locale: ptBR});
        break;
      case 'this_month':
        from = startOfMonth(today);
        break;
      case 'last_month': {
        const lastMonth = subMonths(today, 1);
        from = startOfMonth(lastMonth);
        to = endOfMonth(lastMonth);
        break;
      }
      case 'all':
        from = undefined;
        to = undefined;
        break;
      case 'custom':
        // No custom, o usuário define, então não fazemos nada aqui
        return;
    }
    form.setValue('dateRange', {from, to});
  }, [period, form]);
  
  
  const handleSubmit = (data: QuotationFilterValues) => {
    const finalFilters: Omit<QuotationFilterValues, 'dateRange'> = {
      cpf: data.cpf ? onlyDigits(data.cpf) : '',
      status: data.status !== 'all' ? data.status : '',
    };
    
    if (data.dateRange?.from) {
      finalFilters.created_at__gte = format(data.dateRange.from, 'yyyy-MM-dd') + ' 00:00:00';
    }
    if (data.dateRange?.to) {
      finalFilters.created_at__lte = format(data.dateRange.to, 'yyyy-MM-dd') + ' 23:59:59';
    }
    
    onFilterChange(finalFilters);
  };
  
  const handleReset = () => {
    form.reset();
    setPeriod('all');
    onFilterChange({});
  };
  
  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
              <FormField
                control={form.control}
                name="cpf"
                render={({field}) => (
                  <FormItem>
                    <FormLabel>CPF</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o CPF"
                        {...field}
                        onChange={(e) => field.onChange(formatCPF(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({field}) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ''}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Todos"/>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="PENDING">Pendente</SelectItem>
                        <SelectItem value="PROCESSING">Processando</SelectItem>
                        <SelectItem value="CREATED_QUOTATION">Proposta criada</SelectItem>
                        <SelectItem value="ACCEPTED">Aceite digital</SelectItem>
                        <SelectItem value="ERROR">Erro</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormItem>
                <FormLabel>Período</FormLabel>
                <Select value={period} onValueChange={setPeriod}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um período"/>
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="today">Hoje</SelectItem>
                    <SelectItem value="this_week">Esta semana</SelectItem>
                    <SelectItem value="this_month">Este mês</SelectItem>
                    <SelectItem value="last_month">Mês passado</SelectItem>
                    {/*<SelectItem value="custom">Personalizado</SelectItem>*/}
                  </SelectContent>
                </Select>
              </FormItem>
              <FormField
                control={form.control}
                name="dateRange"
                render={({field}) => (
                  <FormItem className={cn(period !== 'custom' && 'hidden')}>
                    <FormLabel>Intervalo Personalizado</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4"/>
                            {field.value?.from ? (
                              field.value.to ? (
                                <>
                                  {format(field.value.from, 'dd/MM/yy')} - {format(field.value.to, 'dd/MM/yy')}
                                </>
                              ) : (
                                format(field.value.from, 'dd/MM/yy')
                              )
                            ) : (
                              <span>Selecione um intervalo</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="range"
                          selected={field.value}
                          onSelect={field.onChange}
                          numberOfMonths={2}
                        />
                      </PopoverContent>
                    </Popover>
                  </FormItem>
                )}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleReset} disabled={isFiltering}>
                <X className="h-4 w-4 mr-2"/>
                Limpar
              </Button>
              <Button type="submit" disabled={isFiltering}>
                <Search className="h-4 w-4 mr-2"/>
                Filtrar
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

