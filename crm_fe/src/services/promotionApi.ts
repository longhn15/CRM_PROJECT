import axiosInstance from './axiosInstance';
import { unwrap } from './apiHelper';
import { CreatePromotionRequest, Promotion, ValidatePromotionRequest } from '../types/promotion';

const BASE = '/promotions';

export const promotionApi = {
  list: () => axiosInstance.get<any>(`/api/v1${BASE}`).then(res => unwrap<any>(res)),
  getById: (id: string) => axiosInstance.get<any>(`/api/v1${BASE}/${id}`).then(res => unwrap<any>(res)),
  create: (data: CreatePromotionRequest) => axiosInstance.post<any>(`/api/v1${BASE}`, data).then(res => unwrap<any>(res)),
  update: (id: string, data: CreatePromotionRequest) => axiosInstance.put<any>(`/api/v1${BASE}/${id}`, data).then(res => unwrap<any>(res)),
  delete: (id: string) => axiosInstance.delete<any>(`/api/v1${BASE}/${id}`).then(res => unwrap<any>(res)),
  validate: (req: ValidatePromotionRequest) => axiosInstance.post<any>(`/api/v1${BASE}/validate`, req).then(res => unwrap<any>(res)),
};
