import {Controller, Control, FieldValues, Path} from "react-hook-form";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {StateFederation} from "@/models/state-federations.models.ts";
import {City} from "@/models/cities.models.ts";

interface CityStateFederationSelectProps<T extends FieldValues> {
  control: Control<T>;
  states: StateFederation[];
  cities: City[];
  disableAddressFields?: boolean;
  isLoadingCities?: boolean;
  onStateChange: (stateId: string) => void;
}

export function CityStateFederationSelect<T extends FieldValues>({
                                                                   control,
                                                                   states,
                                                                   cities,
                                                                   disableAddressFields,
                                                                   isLoadingCities,
                                                                   onStateChange,
                                                                 }: CityStateFederationSelectProps<T>) {

  return (
    <div className="flex flex-col gap-2 md:flex-row">
      <Controller
        name={"state" as Path<T>}
        control={control}
        render={({field}) => (
          <Select
            disabled={disableAddressFields}
            value={field.value ?? ''}
            onValueChange={(val) => {
              field.onChange(val);
              onStateChange(val);
            }}
          >
            <SelectTrigger className="w-full md:w-1/2">
              <SelectValue placeholder="Estado"/>
            </SelectTrigger>
            <SelectContent className="overflow-y-auto max-h-80">
              {states?.map((state) => (
                <SelectItem key={state.id} value={state.id}>
                  {state.description}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />

      <Controller
        name={"city" as Path<T>}
        control={control}
        render={({field}) => (
          <Select
            disabled={disableAddressFields || isLoadingCities}
            value={field.value ?? ''}
            onValueChange={field.onChange}
          >
            <SelectTrigger className="w-full md:w-1/2">
              <SelectValue placeholder="Cidade"/>
            </SelectTrigger>
            <SelectContent className="overflow-y-auto max-h-80">
              {cities?.map((city) => (
                <SelectItem key={city.id} value={city.id}>
                  {city.description}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
}
