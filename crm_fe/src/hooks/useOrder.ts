import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '../services/orderApi';
import { promotionApi } from '../services/promotionApi';
import { queryKeys } from '../services/query/queryKeys';
import { CreateOrderRequest } from '../types/order';
import { ValidatePromotionRequest } from '../types/promotion';
import toast from 'react-hot-toast';

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOrderRequest) => orderApi.createOrder(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders() });
      toast.success('Tạo đơn hàng thành công');
    },
  });
};

export const useValidatePromotion = () => {
  return useMutation({
    mutationFn: (req: ValidatePromotionRequest) => promotionApi.validate(req),
  });
};

export const useOrders = (page = 0, size = 20) => {
  return useQuery({
    queryKey: queryKeys.ordersList({ page, size }),
    queryFn: () => orderApi.getOrders(page, size),
  });
};

export const useOrderDetail = (id: string) => {
  return useQuery({
    queryKey: queryKeys.orderDetail(id),
    queryFn: () => orderApi.getOrderById(id),
    enabled: !!id,
  });
};

export const useOrderHistories = (id: string) => {
  return useQuery({
    queryKey: [...queryKeys.orderDetail(id), 'histories'],
    queryFn: () => orderApi.getOrderHistories(id),
    enabled: !!id,
  });
};

export const useConfirmOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orderApi.confirmOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.orders() }),
  });
};

export const usePayOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orderApi.payOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.orders() }),
  });
};

export const useCancelOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orderApi.cancelOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.orders() }),
  });
};
