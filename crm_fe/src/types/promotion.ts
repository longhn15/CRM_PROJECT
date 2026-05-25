export type PromotionType = 'PERCENT' | 'FIXED';

export interface Promotion {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: PromotionType;
  value: string; // decimal as string
  maxDiscount?: string;
  minOrderValue?: string;
  active: boolean;
  startAt?: string; // ISO date
  endAt?: string; // ISO date
}

export interface CreatePromotionRequest {
  code: string;
  name: string;
  description?: string;
  type: PromotionType;
  value: string;
  maxDiscount?: string;
  minOrderValue?: string;
  active?: boolean;
  startAt?: string;
  endAt?: string;
}

export interface ValidatePromotionRequest {
  promotionId?: string;
  promotionCode?: string;
  code?: string;
  subtotalAmount?: string;
  subtotal?: string;
}

export type { ValidatePromotionResponse } from './order';
