import {useEffect, useState} from "react";
import {useForm, Controller} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {ChevronDown, ChevronUp, ArrowLeft} from "lucide-react";
import {useNavigate} from "react-router-dom";

import {useCreateQuotation} from "@/hooks/api/quotations-api";
import {useCep} from "@/hooks/api/cep-api";
import {useBanks} from "@/hooks/api/banks-api";
import {useStateFederations} from "@/hooks/api/state-federations-api";
import {useCities} from "@/hooks/api/cities-api";
import MaskedInput from "@/components/ui/masked-input";
import BankSelect from "@/components/forms/bank-select";
import CpfInput from "@/components/forms/cpf-input.tsx";
import {CityStateFederationSelect} from "@/components/forms/city-state-select.tsx";
import DateInput from "@/components/forms/date-input.tsx";
import {isValidCPF} from "@/lib/validators/cpf-validator.ts";
import {ErrorUtils} from "@/lib/errorUtils.ts";
import {toast} from "sonner";
import {onlyDigits} from "@/lib/string-utils.ts";
import {Sex} from "@/models/quotations.models.ts";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group.tsx";

const quotationSchema = z.object({
  cpf: z.string({error: 'CPF inválido'})
    .min(14, "CPF inválido")
    .max(14, {error: 'CPF inválido'})
    .refine(val => isValidCPF(val), {error: 'CPF inválido'}),

  birth_date: z.date({error: "Data de nascimento obrigatória"}),
  bank: z.string({error: 'O banco é obrigatório'}),
  bank_agency: z.string({error: 'Agência obrigatória'}).min(1, {error: 'Agência obrigatória'}),
  bank_account: z.string({error: 'Conta bancária obrigatória'}).min(1, {error: 'Conta bancária obrigatória'}),
  phone_number: z.string({error: 'Telefone inválido'}).min(10, {error: 'Telefone inválido'}),
  email: z.email({error: 'Email inválido'}),
  sex: z.enum(['M', 'F'], {error: 'Sexo inválido'}),
  name: z.string().optional(),
  postal_code: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  street: z.string().optional(),
  neighborhood: z.string().optional(),
  number: z.string().optional(),
  complement: z.string().optional(),
});

export default function NewQuotationPage() {
  const navigate = useNavigate();
  const createQuotation = useCreateQuotation();
  const {data: banks} = useBanks();
  const {data: states} = useStateFederations();
  const [selectedState, setSelectedState] = useState<string | undefined>();
  const {
    data: cities,
    refetch: refetchCities,
    isLoading: isLoadingCities
  } = useCities({state_federation__id: selectedState});
  const [showOptional, setShowOptional] = useState(false);

  const {register, handleSubmit, setValue, watch, control, formState} = useForm({
    resolver: zodResolver(quotationSchema),
    defaultValues: {
      bank: '237',
      sex: 'M',
    },
    mode: "onSubmit",
  });


  const {errors, isSubmitted} = formState;
  const postalCode = watch('postal_code', ""); // valor inicial vazio
  const {data: cepData, refetch: refetchCep} = useCep(postalCode);

  useEffect(() => {
    void refetchCep();
  }, [postalCode, refetchCep]);

  useEffect(() => {
    if (selectedState) {
      void refetchCities();
      if (cepData && cepData.ibge.substring(0, 2) === selectedState) {
        setValue('city', cepData.ibge);
      } else {
        setValue('city', '');
      }
    }
  }, [selectedState, refetchCities, setValue, cepData]);

  useEffect(() => {
    if (!cepData) return;

    const stateObj = states?.results.find(
      (s) => s.acronym.toUpperCase() === cepData.uf.toUpperCase()
    );
    if (stateObj) {
      setValue('state', stateObj.id);
      setValue('city', cepData.ibge);
      setSelectedState(stateObj.id);
    }

    setValue('street', cepData.logradouro);
    setValue('neighborhood', cepData.bairro);
  }, [cepData, setValue, states]);

  const disableAddressFields = !!cepData;

  const onSubmit = (values: {
    cpf: string;
    birth_date: Date;
    bank: string;
    bank_agency: string;
    bank_account: string;
    phone_number: string;
    name?: string | undefined;
    email?: string | undefined;
    sex?: Sex | undefined;
    postal_code?: string | undefined;
    state?: string | undefined;
    city?: string | undefined;
    street?: string | undefined;
    neighborhood?: string | undefined;
    number?: string | undefined;
    complement?: string | undefined;
  }) => {
    createQuotation.mutate({
      cpf: onlyDigits(values.cpf),
      birth_date: values.birth_date.toISOString().substring(0, 10),
      bank: values.bank,
      bank_agency: onlyDigits(values.bank_agency),
      bank_account: onlyDigits(values.bank_account),
      phone_number: onlyDigits(values.phone_number),
      name: values.name,
      email: values.email,
      person_name: values.name,
      sex: values.sex,
      postal_code: values.postal_code ? onlyDigits(values.postal_code) : values.postal_code,
      city: values.city,
      street: values.street,
      neighborhood: values.neighborhood,
      number: values.number,
      complement: values.complement,
    }, {
      onSuccess: () => {
        toast.success('Sucesso!');
        navigate(`/app/quotations`);
      },
      onError: (err) => ErrorUtils.displayAxiosError(err)
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2"/>
        </Button>
        <h1 className="text-2xl font-bold">Nova proposta</h1>
      </div>

      <div className="bg-white rounded-lg shadow-md border p-6 space-y-4 overflow-visible">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-h-[75vh] overflow-y-auto px-2">

          <div>
            <h2 className="text-lg font-semibold mb-4">Dados Pessoais</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <CpfInput control={control} name="cpf" error={isSubmitted ? errors.cpf?.message : undefined}/>
              <div className="flex flex-col gap-1">
                <Controller
                  name="phone_number"
                  control={control}
                  render={({field}) => (
                    <MaskedInput {...field} value={field.value ?? ""} mask="phone" placeholder="Telefone"
                                 maxLength={15}/>
                  )}
                />
                {isSubmitted && errors && errors.phone_number &&
                    <p className="text-sm text-red-500">{errors.phone_number.message}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <DateInput control={control}
                           name="birth_date"
                           displayFormat="dd/MM/yyyy"
                           placeholder="Data de nascimento"/>
                {isSubmitted && errors && errors.birth_date &&
                    <p className="text-sm text-red-500">{errors.birth_date.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
              <div className="flex flex-col md:col-span-2">
                <Input
                  {...register("email")}
                  placeholder="E-mail"
                  type="email"
                  maxLength={255}
                />
                {isSubmitted && errors && errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-medium text-muted-foreground">
                  Sexo
                </label>
                <Controller
                  name="sex"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex items-center gap-3"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="M"
                          id="male"
                          className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-50"
                        />
                        <label htmlFor="male" className="text-sm cursor-pointer select-none">
                          Masculino
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="F"
                          id="female"
                          className="data-[state=checked]:border-pink-500 data-[state=checked]:bg-pink-50"
                        />
                        <label htmlFor="female" className="text-sm cursor-pointer select-none">
                          Feminino
                        </label>
                      </div>
                    </RadioGroup>
                  )}
                />
                {isSubmitted && errors && errors.sex && (
                  <p className="text-sm text-red-500">{errors.sex.message}</p>
                )}
              </div>
            </div>
          </div>


          <div>
            <h2 className="text-lg font-semibold mb-4">Dados Bancários</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <BankSelect
                control={control}
                name="bank"
                banks={banks?.results || []}
                error={isSubmitted ? errors.bank?.message : undefined}
              />
              <div className="flex flex-col gap-1">
                <Controller
                  name="bank_agency"
                  control={control}
                  render={({field}) => (
                    <MaskedInput {...field} value={field.value ?? ""}
                                 mask="bank" placeholder="Agência + Dígito"
                                 maxLength={6}/>
                  )}
                />

                {isSubmitted && errors && errors.bank_agency &&
                    <p className="text-sm text-red-500">{errors.bank_agency.message}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <Controller
                  name="bank_account"
                  control={control}
                  render={({field}) => (
                    <MaskedInput {...field} value={field.value ?? ""}
                                 mask="bank" placeholder="Conta + Dígito"
                                 maxLength={12}/>
                  )}
                />

                {isSubmitted && errors && errors.bank_account &&
                    <p className="text-sm text-red-500">{errors.bank_account.message}</p>}
              </div>
            </div>
          </div>

          <div>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowOptional(prev => !prev)}
              className="flex items-center justify-between w-full"
            >
              Campos adicionais {showOptional ? <ChevronUp/> : <ChevronDown/>}
            </Button>

            {showOptional && (
              <div className="mt-4 space-y-6">
                <h2 className="text-lg font-semibold">Endereço</h2>
                <div className="grid grid-cols-1 gap-4">
                  <Input {...register("name")} placeholder="Nome" maxLength={255}/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Controller
                    name="postal_code"
                    control={control}
                    render={({field}) => (
                      <MaskedInput {...field} value={field.value ?? ""} mask="postal_code" placeholder="CEP"
                                   maxLength={9}/>
                    )}
                  />

                  <CityStateFederationSelect control={control}
                                             states={states?.results || []}
                                             cities={cities?.results || []}
                                             disableAddressFields={disableAddressFields}
                                             isLoadingCities={isLoadingCities}
                                             onStateChange={(st) => {
                                               setValue("state", st);
                                               setSelectedState(st);
                                               setValue("city", "");
                                             }}/>

                  <Input {...register("street")} placeholder="Rua"
                         disabled={disableAddressFields && cepData?.logradouro !== ''}/>
                  <Input {...register("neighborhood")} placeholder="Bairro"
                         disabled={disableAddressFields && cepData?.bairro !== ''}/>
                  <Input {...register("number")} placeholder="Número"/>
                  <Input {...register("complement")} placeholder="Complemento"/>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button type="submit" disabled={createQuotation.isPending}>Salvar</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
