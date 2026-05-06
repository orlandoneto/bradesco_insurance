import {Control, Controller, FieldValues, Path} from "react-hook-form";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {Button} from "@/components/ui/button";
import {ChevronsUpDown, Check} from "lucide-react";
import {cn} from "@/lib/utils";
import {useEffect, useMemo, useState} from "react";
import {Bank} from "@/models/banks.models";

interface BankSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  banks: Bank[];
  error?: string;
}

export default function BankSelect<T extends FieldValues>({
                                                            control,
                                                            name,
                                                            banks,
                                                            error,
                                                          }: BankSelectProps<T>) {
  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timeout);
  }, [search]);

  const filteredBanks = useMemo(() => {
    if (!debouncedSearch) return banks.slice(0, 25);
    const lower = debouncedSearch.toLowerCase();
    return banks.filter(
      (bank) => `${bank.id} ${bank.short_name}`.toLowerCase().includes(lower)
    ).slice(0, 25);
  }, [debouncedSearch, banks]);

  return (
    <Controller
      name={name}
      control={control}
      render={({field}) => {
        const val = field.value;
        const selected = banks.find(b => b.id === val);

        return (
          <div className="flex flex-col gap-1">
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between truncate"
                >
                  {selected ? selected.id + ' - ' + selected.short_name : "Selecione o banco"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50"/>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[400px] p-0">
                <Command>
                  <CommandInput
                    placeholder="Buscar banco..."
                    value={search}
                    onValueChange={(val) => setSearch(val)}
                  />
                  <CommandList>
                    {filteredBanks.length === 0 && <CommandEmpty>Nenhum banco encontrado.</CommandEmpty>}
                    <CommandGroup>
                      {filteredBanks.map((bank) => (
                        <CommandItem
                          key={bank.id}
                          value={`${bank.id} - ${bank.short_name}`}
                          className="truncate"
                          onSelect={() => {
                            field.onChange(bank.id);
                            setOpen(false);
                            setSearch(""); // limpa pesquisa
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              bank.id === field.value ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {`${bank.id} - ${bank.short_name}`}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );
      }}
    />
  );
}
