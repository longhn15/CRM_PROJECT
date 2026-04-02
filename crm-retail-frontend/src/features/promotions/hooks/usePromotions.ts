import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { promotionApi } from '../api/promotion.api'
import type { PageParams } from '@/common/types/api'
import type { CreatePromotionRequest } from '@/common/types/promotion'

const keys = {
  list: (p: object) => ['promotions', 'list', p] as const,
  detail: (id: number) => ['promotions', 'detail', id] as const,
}

export function usePromotions(params: PageParams & { search?: string }) {
  return useQuery({ queryKey: keys.list(params), queryFn: () => promotionApi.getList(params) })
}

export function usePromotion(id: number) {
  return useQuery({ queryKey: keys.detail(id), queryFn: () => promotionApi.getById(id), enabled: !!id })
}

export function useCreatePromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: promotionApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['promotions', 'list'] }),
  })
}

export function useUpdatePromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreatePromotionRequest }) => promotionApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['promotions', 'list'] })
      qc.invalidateQueries({ queryKey: keys.detail(id) })
    },
  })
}
