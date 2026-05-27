import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/common/Modal';
import { UserCheck } from 'lucide-react';
import { Customer } from '../../../types/customer';

// Define the validation schema using Zod
const customerSchema = z.object({
  fullName: z.string().trim().min(1, 'Họ tên khách hàng không được để trống'),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => !val || /^(0|\+84|84)[0-9]{9,10}$/.test(val),
      'Số điện thoại không hợp lệ (phải bắt đầu bằng 0, 84 hoặc +84 và có 9-10 chữ số)'
    ),
  email: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Địa chỉ email không đúng định dạng'
    ),
  genderCode: z.string().optional().or(z.literal('')),
  dob: z.string().optional().or(z.literal(''))
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formMode: 'create' | 'edit';
  initialData: CustomerFormValues;
  isPending: boolean;
  onSubmit: (values: CustomerFormValues) => void;
  selectedCustomer: Customer | null;
  generalError?: string | null;
}

export default function CustomerFormModal({
  isOpen,
  onClose,
  formMode,
  initialData,
  isPending,
  onSubmit,
  selectedCustomer,
  generalError
}: CustomerFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialData
  });

  // Reset form when the modal opens or initial data changes
  useEffect(() => {
    if (isOpen) {
      reset(initialData);
    }
  }, [isOpen, initialData, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={formMode === 'create' ? 'Tạo khách hàng mới' : 'Chỉnh sửa khách hàng'}
      size="2xl"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/50 hover:text-error-brand hover:bg-error-brand/5 transition-all cursor-pointer bg-transparent border-0"
            onClick={onClose}
            type="button"
          >
            Hủy
          </button>
          <button
            className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 cursor-pointer border-0"
            disabled={isPending}
            onClick={handleSubmit(onSubmit)}
            type="button"
          >
            {formMode === 'create'
              ? (isPending ? 'Đang tạo...' : 'Tạo khách hàng')
              : (isPending ? 'Đang lưu...' : 'Lưu thay đổi')}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {generalError ? (
          <div className="rounded-xl border border-error-brand/20 bg-error-brand/5 px-4 py-3 text-sm text-error-brand flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span>{generalError}</span>
          </div>
        ) : null}

        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <UserCheck className="w-5 h-5 text-primary-brand" />
          <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin khách hàng</h3>
        </div>

        <div className="space-y-4">
          {formMode === 'edit' && selectedCustomer && (
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                Mã khách hàng
              </label>
              <input
                readOnly
                value={selectedCustomer.code ?? selectedCustomer.customerCode ?? ''}
                className="w-full bg-slate-100 border border-transparent rounded-xl px-5 py-3.5 text-sm outline-none text-slate-500 font-bold select-none cursor-not-allowed"
              />
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Họ tên khách hàng <span className="text-error-brand">*</span>
            </label>
            <input
              {...register('fullName')}
              className={`w-full bg-slate-50 border ${errors.fullName ? 'border-error-brand/50 font-bold' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
              type="text"
              placeholder="Nguyễn Văn A"
            />
            {errors.fullName && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Phone */}
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                Số điện thoại
              </label>
              <input
                {...register('phone')}
                className={`w-full bg-slate-50 border ${errors.phone ? 'border-error-brand/50 font-bold' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
                type="tel"
                placeholder="e.g. 0901234567"
              />
              {errors.phone && (
                <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">error</span>
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                Địa chỉ Email
              </label>
              <input
                {...register('email')}
                className={`w-full bg-slate-50 border ${errors.email ? 'border-error-brand/50 font-bold' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
                type="email"
                placeholder="e.g. customer@example.com"
              />
              {errors.email && (
                <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">error</span>
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Gender */}
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                Giới tính
              </label>
              <div className="relative">
                <select
                  {...register('genderCode')}
                  className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none cursor-pointer font-bold text-slate-700"
                >
                  <option value="">-- Chọn giới tính --</option>
                  <option value="MALE">Nam</option>
                  <option value="FEMALE">Nữ</option>
                  <option value="OTHER">Khác</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                Ngày sinh
              </label>
              <input
                type="date"
                {...register('dob')}
                className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none font-bold text-slate-700"
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
