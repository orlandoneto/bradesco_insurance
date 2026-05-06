import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import MaskedInput from "@/components/ui/masked-input";
import {AgencyPercent, BrokeragePercent, UploadConfig} from "@/models/upload.models.ts";
import {useGetCoverages} from "@/hooks/api/coverages-api.ts";
import {Skeleton} from "@/components/ui/skeleton.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";

const agencyOptions: AgencyPercent[] = [
  "0,00", "0,01", "10,00", "20,00", "30,00",
  "40,00", "50,00", "100,00", "120,00", "150,00"
];
const brokerageOptions: BrokeragePercent[] = [
  "0,01", "10,00", "20,00", "30,00", "40,00", "50,00"
];

export default function UploadConfigForm(props: {
  value: UploadConfig;
  onChange: (v: UploadConfig) => void;
}) {
  const {value, onChange} = props;
  const {data} = useGetCoverages();

  const set = (partial: Partial<UploadConfig>) => {
    onChange({...value, ...partial});
  };

  if (!data) return <Skeleton/>;

  const selectedCoverages = value.coverages
    ? value.coverages.split(";").filter(Boolean)
    : [];

  const toggleCoverage = (item: string) => {
    let updated: string[];
    if (selectedCoverages.includes(item)) {
      updated = selectedCoverages.filter(c => c !== item);
    } else {
      updated = [...selectedCoverages, item];
    }

    set({coverages: updated.join(";")});
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-md">

      <div className="space-y-2">
        <Label>Frequência de pagamento</Label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="freq"
              value="M"
              checked={value.paymentFrequency === "M"}
              onChange={() => set({paymentFrequency: "M"})}
            />
            Mensal
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="freq"
              value="Y"
              checked={value.paymentFrequency === "Y"}
              onChange={() => set({paymentFrequency: "Y"})}
            />
            Anual
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <Label>% Agenciamento</Label>
        <Select
          value={value.agencyPercent}
          onValueChange={(v) => set({agencyPercent: v as AgencyPercent})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione"/>
          </SelectTrigger>
          <SelectContent>
            {agencyOptions.map(v => (
              <SelectItem key={v} value={v}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>% Corretagem</Label>
        <Select
          value={value.brokeragePercent}
          onValueChange={(v) => set({brokeragePercent: v as BrokeragePercent})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione"/>
          </SelectTrigger>
          <SelectContent>
            {brokerageOptions.map(v => (
              <SelectItem key={v} value={v}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Morte acidental</Label>
        <MaskedInput
          mask="money"
          value={String(value.accidentalDeath)}
          onChange={(e) => {
            const cents = parseInt(e.target.value.replace(/\D/g, ""), 10);
            set({accidentalDeath: cents});
          }}
        />
      </div>

      <div className="space-y-2 md:col-span-2">
        <Label>Coberturas</Label>

        <div className="flex gap-4 mb-2">
          <button
            type="button"
            className="text-sm underline"
            onClick={() => {
              const all = data.join(";");
              set({coverages: all});
            }}
          >
            Selecionar tudo
          </button>

          <button
            type="button"
            className="text-sm underline"
            onClick={() => set({coverages: ""})}
          >
            Limpar tudo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {data.map((item: string) => (
            <div key={item} className="flex items-center gap-2">
              <Checkbox
                checked={selectedCoverages.includes(item)}
                onCheckedChange={() => toggleCoverage(item)}
              />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
