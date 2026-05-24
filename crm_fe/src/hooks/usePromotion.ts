import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { promotionApi } from '../services/promotionApi';
import { queryKeys } from '../services/query/queryKeys';
import { CreatePromotionRequest, Promotion, ValidatePromotionRequest } from '../types/promotion';
import toast from 'react-hot-toast';

export const usePromotions = () => {
  return useQuery({
    queryKey: queryKeys.promotions(),
    queryFn: () => promotionApi.list(),
    staleTime: 1000 * 60 * 5,
  });
};

export const usePromotion = (id: string) => {
  return useQuery({
    queryKey: queryKeys.promotionDetail(id),
    queryFn: () => promotionApi.getById(id),
    enabled: !!id,
  });
};

export const useValidatePromotion = () => {
  return useMutation({
    mutationFn: (req: ValidatePromotionRequest) => promotionApi.validate(req),
  });
};

export const useCreatePromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePromotionRequest) => promotionApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions() });
      toast.success('Tạo khuyến mãi thành công');
    },
  });
};

export const useUpdatePromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { id: string; data: CreatePromotionRequest }) => promotionApi.update(payload.id, payload.data),
    onSuccess: (data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions() });
      qc.invalidateQueries({ queryKey: queryKeys.promotionDetail(vars.id) });
      toast.success('Cập nhật khuyến mãi thành công');
    },
  });
};

export const useDeletePromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promotionApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions() });
      toast.success('Xóa khuyến mãi thành công');
    },
  });
};
