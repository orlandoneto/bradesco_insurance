import {Controller, Control, Path, FieldValues} from "react-hook-form";
import {format, parseISO} from "date-fns";
import {Calendar} from "@/components/ui/calendar";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {Button} from "@/components/ui/button";
import {Calendar as CalendarIcon} from "lucide-react";
import {useState} from "react";

interface DateInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  displayFormat?: string; // formato exibido no botão
  placeholder?: string;
}

export default function DateInput<T extends FieldValues>({
                                                           control,
                                                           name,
                                                           displayFormat = "dd/MM/yyyy",
                                                           placeholder,
                                                         }: DateInputProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({field}) => {
        const selectedDate = field.value ? parseISO(field.value.toISOString().split("T")[0]) : undefined;

        return (
          <div className="flex flex-col gap-3">
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  role="combobox"
                >
                  {selectedDate ? format(selectedDate, displayFormat) : placeholder || "Selecione a data"}
                  <CalendarIcon className="ml-2 h-4 w-4"/>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4 min-h-[300px]">
                <Calendar
                  className="w-auto h-auto"
                  mode="single"
                  selected={selectedDate}
                  captionLayout="dropdown"
                  onSelect={(date) => {
                    if (date) {
                      field.onChange(date); // salva em ISO
                      setOpen(false);
                    }
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
        );
      }}
    />
  );
}
