import {ViaCepResponse} from "@/models/cep.models";
import axios from "axios";

const cepCache = new Map<string, ViaCepResponse>();

const TTL = 5 * 60 * 1000;

const cepCacheTS = new Map<string, number>();

export const getCep = async (cep: string | undefined): Promise<ViaCepResponse | null> => {
  if (!cep) return null;

  const cleanCep = cep.replace(/\D/g, "");
  if (cleanCep.length !== 8) return null;

  const cached = cepCache.get(cleanCep);
  const ts = cepCacheTS.get(cleanCep);

  if (cached && ts && Date.now() - ts < TTL) {
    return cached;
  }

  try {
    const res = await axios.get(`https://viacep.com.br/ws/${cleanCep}/json/`);
    const data = res.data as ViaCepResponse;

    cepCache.set(cleanCep, data);
    cepCacheTS.set(cleanCep, Date.now());

    return data;
  } catch {
    return null;
  }
};
