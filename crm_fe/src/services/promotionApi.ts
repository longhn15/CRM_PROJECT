import axiosInstance from './axiosInstance';
import { unwrap } from './apiHelper';
import { CreatePromotionRequest, Promotion, ValidatePromotionRequest } from '../types/promotion';

const BASE = '/promotions';

export const promotionApi = {
  list: () => axiosInstance.get<any>(`${BASE}`).then(res => unwrap<any>(res)),
  getById: (id: string) => axiosInstance.get<any>(`${BASE}/${id}`).then(res => unwrap<any>(res)),
  create: (data: CreatePromotionRequest) => axiosInstance.post<any>(`${BASE}`, data).then(res => unwrap<any>(res)),
  update: (id: string, data: CreatePromotionRequest) => axiosInstance.put<any>(`${BASE}/${id}`, data).then(res => unwrap<any>(res)),
  delete: (id: string) => axiosInstance.delete<any>(`${BASE}/${id}`).then(res => unwrap<any>(res)),
  validate: (req: ValidatePromotionRequest) => {
    const payload = {
      code: req.promotionCode ?? req.code,
      subtotal: req.subtotalAmount ?? req.subtotal,
    };

    return axiosInstance.post<any>(`${BASE}/validate`, payload).then(res => unwrap<any>(res));
  },
};
