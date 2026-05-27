import React from 'react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { Supplier } from '../../../types/procurement';
import { Landmark, Mail, MapPin, Info, Phone, User, FileText } from 'lucide-react';

interface SupplierFormProps {
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
  formMode: 'create' | 'edit';
  selectedSupplier: Supplier | null;
}

export default function SupplierForm({
  register,
  errors,
  formMode,
  selectedSupplier,
}: SupplierFormProps) {
  return (
    <div className="space-y-6">
      {/* 2-Column layout for Profile and Contact/Financials */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Core profile identity */}
        <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
            <Info className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-black uppercase tracking-wider">Hồ sơ nhà cung cấp</span>
          </div>

          <div className="space-y-4">
            {/* Code */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                Mã nhà cung cấp <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="NCC_001..."
                disabled={formMode === 'edit'}
                className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none transition-all ${
                  errors.code
                    ? 'border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5'
                    : 'border-slate-100 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5'
                }`}
                {...register('code')}
              />
              {errors.code && (
                <p className="mt-1.5 ml-1 text-xs font-semibold text-rose-500">
                  {errors.code.message as string}
                </p>
              )}
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                Tên nhà cung cấp <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Công ty TNHH Giải pháp số..."
                className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none transition-all ${
                  errors.name
                    ? 'border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5'
                    : 'border-slate-100 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5'
                }`}
                {...register('name')}
              />
              {errors.name && (
                <p className="mt-1.5 ml-1 text-xs font-semibold text-rose-500">
                  {errors.name.message as string}
                </p>
              )}
            </div>

            {/* Tax Code & Group ID */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Mã số thuế
                </label>
                <input
                  type="text"
                  placeholder="0101234567..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm"
                  {...register('taxCode')}
                />
                {errors.taxCode && (
                  <p className="mt-1.5 ml-1 text-xs font-semibold text-rose-500">
                    {errors.taxCode.message as string}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Nhóm phân loại
                </label>
                <input
                  type="text"
                  placeholder="Mã nhóm..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm"
                  {...register('supplierGroupId')}
                />
                {errors.supplierGroupId && (
                  <p className="mt-1.5 ml-1 text-xs font-semibold text-rose-500">
                    {errors.supplierGroupId.message as string}
                  </p>
                )}
              </div>
            </div>

            {/* Status & Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Trạng thái <span className="text-rose-500">*</span>
                </label>
                <select
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all cursor-pointer font-semibold text-slate-700 text-sm"
                  {...register('status')}
                >
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Không hoạt động</option>
                  <option value="BLACKLISTED">Danh sách đen</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Tiền thanh toán
                </label>
                <select
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all cursor-pointer font-semibold text-slate-700 text-sm"
                  {...register('currencyCode')}
                >
                  <option value="VND">VND</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Contact & Financial Bank Information */}
        <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
            <Mail className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-black uppercase tracking-wider">Liên hệ & Tài chính</span>
          </div>

          <div className="space-y-3.5">
            {/* Representative Name & Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Người đại diện
                </label>
                <input
                  type="text"
                  placeholder="Nguyễn Văn A..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm"
                  {...register('contactName')}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  placeholder="0987654321..."
                  className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none transition-all text-sm ${
                    errors.phone
                      ? 'border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5'
                      : 'border-slate-100 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5'
                  }`}
                  {...register('phone')}
                />
                {errors.phone && (
                  <p className="mt-1.5 ml-1 text-xs font-semibold text-rose-500">
                    {errors.phone.message as string}
                  </p>
                )}
              </div>
            </div>

            {/* Email & Website */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Email liên hệ
                </label>
                <input
                  type="text"
                  placeholder="ncc@domain.com..."
                  className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none transition-all text-sm ${
                    errors.email
                      ? 'border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5'
                      : 'border-slate-100 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5'
                  }`}
                  {...register('email')}
                />
                {errors.email && (
                  <p className="mt-1.5 ml-1 text-xs font-semibold text-rose-500">
                    {errors.email.message as string}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Website
                </label>
                <input
                  type="text"
                  placeholder="https://ncc.com..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm"
                  {...register('website')}
                />
              </div>
            </div>

            <div className="h-px bg-slate-100 my-2" />

            {/* Bank Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                Ngân hàng giao dịch
              </label>
              <input
                type="text"
                placeholder="Vietcombank chi nhánh Hà Nội..."
                className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm"
                {...register('bankName')}
              />
            </div>

            {/* Bank Account Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Số tài khoản
                </label>
                <input
                  type="text"
                  placeholder="101123456789..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all font-mono text-sm"
                  {...register('bankAccountNo')}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                  Chủ tài khoản
                </label>
                <input
                  type="text"
                  placeholder="CONG TY TNHH..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all font-semibold uppercase text-sm"
                  {...register('bankAccountName')}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: Administrative Address details */}
      <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
          <MapPin className="w-4 h-4 text-blue-500" />
          <span className="text-xs font-black uppercase tracking-wider">Địa chỉ hành chính</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
              Đường, số nhà
            </label>
            <input
              type="text"
              placeholder="123 Trần Hưng Đạo..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-500/5 text-sm transition-all"
              {...register('addressLine')}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
              Phường / xã
            </label>
            <input
              type="text"
              placeholder="e.g. Phường Võ Thị Sáu..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-500/5 text-sm transition-all"
              {...register('ward')}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
              Quận / huyện
            </label>
            <input
              type="text"
              placeholder="e.g. Quận 3..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-500/5 text-sm transition-all"
              {...register('district')}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
              Tỉnh / thành phố
            </label>
            <input
              type="text"
              placeholder="e.g. Thành phố Hồ Chí Minh..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-500/5 text-sm transition-all"
              {...register('province')}
            />
          </div>
        </div>
      </div>

      {/* Notes / Ghi chú */}
      <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
          <FileText className="w-4 h-4 text-blue-500" />
          <span className="text-xs font-black uppercase tracking-wider">Mô tả / Ghi chú</span>
        </div>
        <textarea
          rows={3}
          placeholder="Nhập ghi chú hoặc mô tả về nhà cung cấp này..."
          className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-white focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm font-semibold"
          {...register('note')}
        />
      </div>
    </div>
  );
}
