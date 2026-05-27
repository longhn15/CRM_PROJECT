import React from 'react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { Store as StoreInterface } from '../../../types/store';
import { Store as StoreIcon, Phone, MapPin, Info } from 'lucide-react';

export interface StoreFormValues {
  code: string;
  name: string;
  type: 'MAIN_STORE' | 'BRANCH';
  phone?: string;
  email?: string;
  addressLine?: string;
  ward?: string;
  district?: string;
  province?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'CLOSED';
  openedAt: string;
  closedAt: string;
}

interface StoreFormProps {
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
  formMode: 'create' | 'edit';
  selectedStore: StoreInterface | null;
}

export default function StoreForm({
  register,
  errors,
  formMode,
  selectedStore,
}: StoreFormProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Column 1: Core details */}
      <div className="lg:col-span-7 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <StoreIcon className="w-5 h-5 text-primary-brand" />
          <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin cửa hàng</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Code */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Mã cửa hàng
            </label>
            <input
              {...register('code')}
              className={`w-full bg-slate-50 border ${
                errors.code ? 'border-error-brand/50' : 'border-transparent'
              } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
              type="text"
              placeholder="e.g. STORE-001"
              disabled={formMode === 'edit'}
            />
            {errors.code && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.code.message as string}
              </p>
            )}
          </div>

          {/* Name */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Tên cửa hàng
            </label>
            <input
              {...register('name')}
              className={`w-full bg-slate-50 border ${
                errors.name ? 'border-error-brand/50' : 'border-transparent'
              } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
              type="text"
              placeholder="Cửa hàng chính Hà Nội..."
            />
            {errors.name && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.name.message as string}
              </p>
            )}
          </div>

          {/* Type */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Loại hình
            </label>
            <div className="relative">
              <select
                {...register('type')}
                className={`w-full bg-slate-50 border ${
                  errors.type ? 'border-error-brand/50' : 'border-transparent'
                } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none cursor-pointer`}
              >
                <option value="BRANCH">Chi nhánh</option>
                <option value="MAIN_STORE">Cửa hàng chính</option>
              </select>
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                expand_more
              </span>
            </div>
            {errors.type && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.type.message as string}
              </p>
            )}
          </div>

          {/* Status */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Trạng thái
            </label>
            <div className="relative">
              <select
                {...register('status')}
                className={`w-full bg-slate-50 border ${
                  errors.status ? 'border-error-brand/50' : 'border-transparent'
                } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none cursor-pointer`}
              >
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
                <option value="MAINTENANCE">Bảo trì</option>
                <option value="CLOSED">Đóng cửa</option>
              </select>
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                expand_more
              </span>
            </div>
            {errors.status && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.status.message as string}
              </p>
            )}
          </div>

          {/* Opened At */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Giờ mở cửa
            </label>
            <input
              {...register('openedAt')}
              type="time"
              className={`w-full bg-slate-50 border ${
                errors.openedAt ? 'border-error-brand/50' : 'border-transparent'
              } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
            />
            {errors.openedAt && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.openedAt.message as string}
              </p>
            )}
          </div>

          {/* Closed At */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Giờ đóng cửa
            </label>
            <input
              {...register('closedAt')}
              type="time"
              className={`w-full bg-slate-50 border ${
                errors.closedAt ? 'border-error-brand/50' : 'border-transparent'
              } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
            />
            {errors.closedAt && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.closedAt.message as string}
              </p>
            )}
          </div>
        </div>

        <div className="h-px bg-slate-100 my-4" />

        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <Phone className="w-5 h-5 text-primary-brand" />
          <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin liên hệ</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Phone */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Số điện thoại
            </label>
            <input
              {...register('phone')}
              className={`w-full bg-slate-50 border ${
                errors.phone ? 'border-error-brand/50' : 'border-transparent'
              } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
              type="tel"
              placeholder="e.g. 0901234567"
            />
            {errors.phone && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.phone.message as string}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="col-span-1">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
              Email
            </label>
            <input
              {...register('email')}
              className={`w-full bg-slate-50 border ${
                errors.email ? 'border-error-brand/50' : 'border-transparent'
              } rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
              type="email"
              placeholder="store@company.com"
            />
            {errors.email && (
              <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {errors.email.message as string}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Column 2: Address Location details */}
      <div className="lg:col-span-5 flex flex-col border border-slate-100 rounded-3xl bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)] p-6 space-y-6">
        <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
          <MapPin className="w-5 h-5 text-primary-brand" />
          <h3 className="text-lg font-bold text-slate-800 font-headline">Vị trí địa lý</h3>
        </div>

        {/* Address Line */}
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
            Địa chỉ (Số nhà, tên đường...)
          </label>
          <input
            {...register('addressLine')}
            className={`w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
            type="text"
            placeholder="e.g. 123 Đường Láng..."
          />
        </div>

        {/* Ward */}
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
            Phường/Xã
          </label>
          <input
            {...register('ward')}
            className={`w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
            type="text"
            placeholder="e.g. Láng Hạ"
          />
        </div>

        {/* District */}
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
            Quận/Huyện
          </label>
          <input
            {...register('district')}
            className={`w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
            type="text"
            placeholder="e.g. Đống Đa"
          />
        </div>

        {/* Province */}
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
            Tỉnh/Thành phố
          </label>
          <input
            {...register('province')}
            className={`w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
            type="text"
            placeholder="e.g. Hà Nội"
          />
        </div>

        {formMode === 'edit' && (
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-primary-brand/[0.04] border border-primary-brand/10 text-xs text-primary-brand font-medium">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p className="leading-relaxed">
              Mã cửa hàng (<strong>{selectedStore?.code}</strong>) là thuộc tính định danh duy nhất và không thể thay đổi sau khi đã khởi tạo.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
