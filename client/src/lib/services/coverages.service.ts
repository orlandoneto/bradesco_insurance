import {api} from "../axios";

export const getCoverages = async (): Promise<string[]> => {
  return api.get('/v1/coverages/', {}).then(res => res.data);
};
