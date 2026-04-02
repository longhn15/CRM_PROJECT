import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse, PageResponse, PageParams } from '@/common/types/api'
import type { Promotion, CreatePromotionRequest, ValidatePromotionRequest, ValidatePromotionResponse } from '@/common/types/promotion'

export const promotionApi = {
  getList: (params: PageParams & { search?: string }) =>
    axiosClient.get<ApiResponse<PageResponse<Promotion>>>('/promotions', { params }).then(r => r.data.data!),

  getById: (id: number) =>
    axiosClient.get<ApiResponse<Promotion>>(`/promotions/${id}`).then(r => r.data.data!),

  create: (data: CreatePromotionRequest) =>
    axiosClient.post<ApiResponse<Promotion>>('/promotions', data).then(r => r.data.data!),

  update: (id: number, data: CreatePromotionRequest) =>
    axiosClient.put<ApiResponse<Promotion>>(`/promotions/${id}`, data).then(r => r.data.data!),

  validate: (data: ValidatePromotionRequest) =>
    axiosClient.post<ApiResponse<ValidatePromotionResponse>>('/promotions/validate', data).then(r => r.data.data!),
}
