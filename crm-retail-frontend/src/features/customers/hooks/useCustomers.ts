import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { customerApi } from '../api/customer.api'
import type { CustomerFilter, CreateCustomerRequest, UpdateCustomerRequest } from '@/common/types/customer'
import { message } from 'antd'

const CUSTOMER_KEYS = {
  all: ['customers'] as const,
  lists: () => [...CUSTOMER_KEYS.all, 'list'] as const,
  list: (filters: CustomerFilter) => [...CUSTOMER_KEYS.lists(), filters] as const,
  detail: (id: number) => [...CUSTOMER_KEYS.all, 'detail', id] as const,
}

export const useCustomers = (filters: CustomerFilter) =>
  useQuery({
    queryKey: CUSTOMER_KEYS.list(filters),
    queryFn: () => customerApi.getAll(filters).then(r => r.data.data),
  })

export const useCustomer = (id: number) =>
  useQuery({
    queryKey: CUSTOMER_KEYS.detail(id),
    queryFn: () => customerApi.getById(id).then(r => r.data.data),
    enabled: !!id,
  })

export const useCreateCustomer = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateCustomerRequest) => customerApi.create(data).then(r => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CUSTOMER_KEYS.lists() })
      message.success('Tạo khách hàng thành công')
    },
  })
}

export const useUpdateCustomer = (id: number) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateCustomerRequest) =>
      customerApi.update(id, data).then(r => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CUSTOMER_KEYS.lists() })
      qc.invalidateQueries({ queryKey: CUSTOMER_KEYS.detail(id) })
      message.success('Cập nhật thành công')
    },
  })
}

export const useChangeCustomerStatus = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      customerApi.changeStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CUSTOMER_KEYS.lists() })
      message.success('Cập nhật trạng thái thành công')
    },
  })
}
