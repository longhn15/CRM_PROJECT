import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orderApi } from '../api/order.api'
import type { OrderFilter } from '@/common/types/order'
import type { PageParams } from '@/common/types/api'

const keys = {
  list: (p: OrderFilter & PageParams) => ['orders', 'list', p] as const,
  detail: (id: number) => ['orders', 'detail', id] as const,
  histories: (id: number) => ['orders', 'histories', id] as const,
}

export function useOrders(params: OrderFilter & PageParams) {
  return useQuery({ queryKey: keys.list(params), queryFn: () => orderApi.getList(params) })
}

export function useOrder(id: number) {
  return useQuery({ queryKey: keys.detail(id), queryFn: () => orderApi.getById(id), enabled: !!id })
}

export function useOrderHistories(id: number) {
  return useQuery({ queryKey: keys.histories(id), queryFn: () => orderApi.getHistories(id), enabled: !!id })
}

export function useCreateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: orderApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders', 'list'] }),
  })
}

export function useConfirmOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => orderApi.confirm(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['orders', 'list'] })
      qc.invalidateQueries({ queryKey: keys.detail(id) })
    },
  })
}

export function usePayOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => orderApi.pay(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['orders', 'list'] })
      qc.invalidateQueries({ queryKey: keys.detail(id) })
    },
  })
}

export function useCancelOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => orderApi.cancel(id, reason),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['orders', 'list'] })
      qc.invalidateQueries({ queryKey: keys.detail(id) })
    },
  })
}
