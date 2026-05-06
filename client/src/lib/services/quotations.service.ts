import {api} from "@/lib/axios.ts";
import {Quotation, QuotationImpl} from "@/models/quotations.models.ts";
import {ListResponse} from "@/models/api.models.ts";
import {onlyDigits} from "@/lib/string-utils.ts";

export const getQuotations = async (params: Record<string, string | number>): Promise<ListResponse<Quotation>> => {
  return api.get("/v1/quotations/", {params: params}).then((res) => {
    const response: ListResponse<Quotation> = res.data;
    response.results = (response.results || []).map(it => new QuotationImpl(it));
    return response;
  });
};

export const getAllQuotations = async (params: Record<string, string | number>): Promise<ListResponse<Quotation>> => {
  const response: ListResponse<Quotation> = {
    results: [],
    next: null,
    previous: null,
    count: 0,
  }
  let page = 1;
  const pageSize = 100;
  while (true) {
    const results = (await getQuotations({...params, page: page, size: pageSize})).results || [];
    response.results.push(...(results));
    if (results.length != pageSize) {
      break;
    }
    page += 1;
  }
  return Promise.resolve(response);
};

export const getQuotation = async (id: string): Promise<Quotation> => {
  if (!id) throw new Error("id is required");
  return api.get(`/v1/quotations/${id}/`).then((res) => new QuotationImpl(res.data));
};

const parsePayload = (payload: Partial<Quotation>): Partial<Quotation> => {
  if (payload.phone_number) {
    payload.phone_number = onlyDigits(payload.phone_number);
  }
  if (payload.cpf) {
    payload.cpf = onlyDigits(payload.cpf).padStart(11, '0');
  }
  if (payload.bank_agency) {
    payload.bank_agency = onlyDigits(payload.bank_agency).padStart(4, '0');
  }
  if (payload.postal_code) {
    payload.postal_code = onlyDigits(payload.postal_code).padStart(8, '0');
  }
  return payload;
}

export const createQuotation = async (payload: Partial<Quotation>): Promise<Quotation> => {
  return api.post("/v1/quotations/", parsePayload(payload)).then((res) => new QuotationImpl(res.data));
};

export const updateQuotation = async (id: string, payload: Partial<Quotation>): Promise<Quotation> => {
  return api.patch(`/v1/quotations/${id}/`, payload).then((res) => new QuotationImpl(res.data));
};

export const processQuotation = async (id: string): Promise<void> => {
  return api.put(`/v1/quotations/${id}/process/`).then((res) => res.data);
};

export const acceptQuotation = async (id: string): Promise<void> => {
  return api.put(`/v1/quotations/${id}/accept/`).then((res) => res.data);
};

export const deleteQuotation = async (id: string): Promise<void> => {
  return api.delete(`/v1/quotations/${id}/`).then((res) => res.data);
};