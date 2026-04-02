import { DiscountType } from '@/common/constants/enums'

export interface Promotion {
  id: number
  code: string
  name: string
  discountType: DiscountType
  discountValue: number
  minOrderAmount?: number
  startDate: string
  endDate: string
  active: boolean
  description?: string
  createdAt: string
}

export interface CreatePromotionRequest {
  code: string
  name: string
  discountType: DiscountType
  discountValue: number
  minOrderAmount?: number
  startDate: string
  endDate: string
  active?: boolean
  description?: string
}

export interface ValidatePromotionRequest {
  code: string
  subtotal: number
}

export interface ValidatePromotionResponse {
  promotionId: number
  discountAmount: number
  finalAmount: number
}
