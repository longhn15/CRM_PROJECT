import dayjs from 'dayjs'
import { OrderStatus, DiscountType } from '@/common/constants/enums'

export const formatDate = (date: string | undefined): string => {
  if (!date) return '-'
  return dayjs(date).format('DD/MM/YYYY')
}

export const formatDateTime = (date: string | undefined): string => {
  if (!date) return '-'
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}

export const formatCurrency = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '-'
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount)
}

export const formatNumber = (value: number | undefined): string => {
  if (value === undefined || value === null) return '-'
  return new Intl.NumberFormat('vi-VN').format(value)
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.DRAFT]: 'Nháp',
  [OrderStatus.CONFIRMED]: 'Đã xác nhận',
  [OrderStatus.PAID]: 'Đã thanh toán',
  [OrderStatus.CANCELLED]: 'Đã hủy',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.DRAFT]: 'default',
  [OrderStatus.CONFIRMED]: 'blue',
  [OrderStatus.PAID]: 'green',
  [OrderStatus.CANCELLED]: 'red',
}

export const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  [DiscountType.PERCENT]: 'Phần trăm (%)',
  [DiscountType.FIXED]: 'Số tiền cố định',
}
