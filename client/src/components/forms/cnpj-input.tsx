import {Controller, Control, FieldValues, Path} from "react-hook-form";
import MaskedInput from "@/components/ui/masked-input";

interface CnpjFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  error?: string;
}

export default function CnpjInput<T extends FieldValues>({
                                                           control,
                                                           name,
                                                           error,
                                                         }: CnpjFieldProps<T>) {
  return (
    <div className="flex flex-col gap-1">
      <Controller
        name={name}
        control={control}
        render={({field}) => (
          <MaskedInput
            {...field}
            mask="cnpj"
            placeholder="CNPJ"
            maxLength={18}
          />
        )}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
