import React, {InputHTMLAttributes, useState, useEffect, useCallback} from "react";
import {Input} from "@/components/ui/input.tsx";

interface MaskedInputProps extends InputHTMLAttributes<HTMLInputElement> {
  mask?: 'cpf' | 'phone' | 'postal_code' | 'bank' | 'cnpj' | 'money';
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function MaskedInput({mask, value: propValue, onChange, ...props}: MaskedInputProps) {
  const [value, setValue] = useState(propValue ?? "");
  
  const applyMask = useCallback((val: string) => {
    const v = val.replace(/\D/g, "");
    
    if (mask === "cpf") {
      return v
        .replace(/^(\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
    }
    
    if (mask === "phone") {
      return v
        .replace(/^(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2");
    }
    
    if (mask === "cnpj") {
      return v
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3/$4")
        .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, "$1.$2.$3/$4-$5");
    }
    
    if (mask === "postal_code") {
      return v.slice(0, 8).replace(/^(\d{5})(\d{0,3})/, "$1-$2");
    }
    
    if (mask === "bank") {
      if (v.length <= 1) return v;
      return v.slice(0, -1) + "-" + v.slice(-1);
    }
    
    if (mask === "money") {
      const digits = v.replace(/\D/g, "");
      const num = Number(digits) / 100;
      return num.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: 2
      });
    }
    
    return val;
  }, [mask]);
  
  // Corrige máscaras iniciais
  useEffect(() => {
    if (propValue == null) {
      setValue("");
      return;
    }
    setValue(applyMask(String(propValue)));
  }, [propValue, applyMask]);
  
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = applyMask(e.target.value);
    setValue(masked);
    if (onChange) onChange({...e, target: {...e.target, value: masked}});
  }, [applyMask, onChange]);
  
  return <Input {...props} value={value} onChange={handleChange} />;
}