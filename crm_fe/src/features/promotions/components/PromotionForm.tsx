import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/common/Modal';
import { useCreatePromotion, useUpdatePromotion } from '../../../hooks/usePromotion';
import { CreatePromotionRequest, Promotion } from '../../../types/promotion';

const moneyRegex = /^\d+(\.\d{1,2})?$/;

const schema = z.object({
  code: z.string().trim().min(1, 'Mã khuyến mãi là bắt buộc').max(50, 'Tối đa 50 ký tự'),
  name: z.string().trim().min(1, 'Tên khuyến mãi là bắt buộc').max(255, 'Tối đa 255 ký tự'),
  description: z.string().max(2000, 'Tối đa 2000 ký tự').optional().or(z.literal('')),
  type: z.enum(['PERCENT', 'FIXED']),
  value: z
    .string()
    .trim()
    .min(1, 'Giá trị giảm là bắt buộc')
    .refine((v) => moneyRegex.test(v), 'Giá trị không hợp lệ'),
  maxDiscount: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || moneyRegex.test(v), 'Giá trị không hợp lệ'),
  minOrderValue: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || moneyRegex.test(v), 'Giá trị không hợp lệ'),
  active: z.boolean(),
  startAt: z.string().optional().or(z.literal('')),
  endAt: z.string().optional().or(z.literal('')),
}).superRefine((data, ctx) => {
  if (data.type === 'PERCENT' && Number(data.value) > 100) {
    ctx.addIssue({
      code: 'custom',
      message: 'Giảm theo phần trăm không được vượt quá 100',
      path: ['value'],
    });
  }

  if (data.startAt && data.endAt && new Date(data.endAt) < new Date(data.startAt)) {
    ctx.addIssue({
      code: 'custom',
      message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
      path: ['endAt'],
    });
  }
});

type FormData = z.infer<typeof schema>;

interface PromotionFormProps {
  isOpen: boolean;
  onClose: () => void;
  promotion?: Promotion | null;
  mode: 'CREATE' | 'EDIT';
}

const toDateTimeInputValue = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function PromotionForm({ isOpen, onClose, promotion, mode }: PromotionFormProps) {
  const createPromotion = useCreatePromotion();
  const updatePromotion = useUpdatePromotion();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
      type: 'FIXED',
      value: '',
      maxDiscount: '',
      minOrderValue: '',
      active: true,
      startAt: '',
      endAt: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'EDIT' && promotion) {
      reset({
        code: promotion.code,
        name: promotion.name,
        description: promotion.description || '',
        type: promotion.type,
        value: promotion.value,
        maxDiscount: promotion.maxDiscount || '',
        minOrderValue: promotion.minOrderValue || '',
        active: promotion.active,
        startAt: toDateTimeInputValue(promotion.startAt),
        endAt: toDateTimeInputValue(promotion.endAt),
      });
      return;
    }

    reset({
      code: '',
      name: '',
      description: '',
      type: 'FIXED',
      value: '',
      maxDiscount: '',
      minOrderValue: '',
      active: true,
      startAt: '',
      endAt: '',
    });
  }, [isOpen, mode, promotion, reset]);

  const mapBackendErrors = (error: any) => {
    const backendErrors: Record<string, string> | undefined = error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
    if (!backendErrors) return false;

    Object.entries(backendErrors).forEach(([key, value]) => {
      setError(key as keyof FormData, { message: value as string });
    });
    return true;
  };

  const onSubmit = async (data: FormData) => {
    const payload: CreatePromotionRequest = {
      code: data.code.trim().toUpperCase(),
      name: data.name.trim(),
      description: data.description?.trim() || undefined,
      type: data.type,
      value: data.value,
      maxDiscount: data.maxDiscount || undefined,
      minOrderValue: data.minOrderValue || undefined,
      active: data.active,
      startAt: data.startAt || undefined,
      endAt: data.endAt || undefined,
    };

    try {
      if (mode === 'CREATE') {
        await createPromotion.mutateAsync(payload);
      } else if (promotion) {
        await updatePromotion.mutateAsync({ id: promotion.id, data: payload });
      }
      onClose();
    } catch (error: any) {
      if (!mapBackendErrors(error)) {
        setError('root', {
          message: error?.response?.data?.message || 'Thao tác khuyến mãi thất bại',
        });
      }
    }
  };

  const isPending = createPromotion.isPending || updatePromotion.isPending;
  const promotionType = watch('type');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'CREATE' ? 'Tạo khuyến mãi' : `Cập nhật: ${promotion?.name || ''}`}
      size="2xl"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="promotion-form"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending ? 'Đang xử lý...' : mode === 'CREATE' ? 'Tạo khuyến mãi' : 'Lưu thay đổi'}
          </button>
        </div>
      }
    >
      <form id="promotion-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errors.root && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {errors.root.message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mã khuyến mãi</label>
            <input
              {...register('code')}
              disabled={mode === 'EDIT'}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-50"
              placeholder="VD: SALE10"
            />
            {errors.code && <p className="text-xs text-red-600 mt-1">{errors.code.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
            <label className="inline-flex items-center gap-2 mt-2">
              <input type="checkbox" {...register('active')} className="w-4 h-4" />
              <span className="text-sm text-gray-700">Đang hoạt động</span>
            </label>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên khuyến mãi</label>
            <input
              {...register('name')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="VD: Giảm giá cuối tuần"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Loại giảm giá</label>
            <select {...register('type')} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option value="FIXED">Giảm cố định</option>
              <option value="PERCENT">Giảm theo %</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Giá trị giảm {promotionType === 'PERCENT' ? '(%)' : '(VND)'}
            </label>
            <input
              {...register('value')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder={promotionType === 'PERCENT' ? 'VD: 10' : 'VD: 50000'}
            />
            {errors.value && <p className="text-xs text-red-600 mt-1">{errors.value.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Giảm tối đa (VND)</label>
            <input
              {...register('maxDiscount')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="Tùy chọn"
            />
            {errors.maxDiscount && <p className="text-xs text-red-600 mt-1">{errors.maxDiscount.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Giá trị đơn tối thiểu (VND)</label>
            <input
              {...register('minOrderValue')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="Tùy chọn"
            />
            {errors.minOrderValue && <p className="text-xs text-red-600 mt-1">{errors.minOrderValue.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bắt đầu</label>
            <input type="datetime-local" {...register('startAt')} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            {errors.startAt && <p className="text-xs text-red-600 mt-1">{errors.startAt.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kết thúc</label>
            <input type="datetime-local" {...register('endAt')} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            {errors.endAt && <p className="text-xs text-red-600 mt-1">{errors.endAt.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
            <textarea {...register('description')} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="Mô tả chương trình khuyến mãi" />
            {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
          </div>
        </div>
      </form>
    </Modal>
  );
}
