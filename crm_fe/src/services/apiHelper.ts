import { AxiosResponse } from 'axios';

export const unwrap = <T = any>(res: AxiosResponse<any>): T => {
  return res.data?.data;
};
