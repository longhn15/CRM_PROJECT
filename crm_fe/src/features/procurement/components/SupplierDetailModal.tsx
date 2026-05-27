import React, { useState } from 'react';
import Modal from '../../../components/common/Modal';
import { Supplier } from '../../../types/procurement';
import { Info, Mail, MapPin, Globe, Landmark, Copy, Check, User, Activity, ShieldAlert, BadgeHelp, CheckCircle, Phone } from 'lucide-react';
import { formatDate } from '../../../utils/format';

interface SupplierDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplier: Supplier | null;
}

export default function SupplierDetailModal({
  isOpen,
  onClose,
  supplier,
}: SupplierDetailModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!supplier) return null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const cleanDeletedPrefix = (val?: string) => {
    if (!val) return '';
    return val.replace(/^__deleted__\d+__/, '');
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'Hoạt động';
      case 'INACTIVE':
        return 'Không hoạt động';
      case 'BLACKLISTED':
        return 'Danh sách đen';
      default:
        return status;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200/50';
      case 'INACTIVE':
        return 'bg-slate-50 text-slate-400 border border-slate-200/50';
      case 'BLACKLISTED':
        return 'bg-rose-50 text-rose-700 border border-rose-200/50';
      default:
        return 'bg-slate-50 text-slate-400 border border-slate-200/50';
    }
  };

  const formatAuditUser = (val?: string) => {
    if (!val) return 'SYSTEM';
    if (val.toLowerCase() === 'system') return 'SYSTEM';
    if (val.length > 8) {
      return `USR-${val.slice(0, 8).toUpperCase()}`;
    }
    return val;
  };

  const renderAuditBadge = (val?: string) => {
    const display = formatAuditUser(val);
    const isSystem = display === 'SYSTEM';
    return (
      <span
        title={val}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border ${
          isSystem
            ? 'bg-slate-50 text-slate-500 border-slate-200/50'
            : 'bg-indigo-50/70 text-indigo-600 border-indigo-100/50'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${isSystem ? 'bg-slate-400' : 'bg-indigo-400 animate-pulse'}`}></span>
        {display}
      </span>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thông tin chi tiết nhà cung cấp"
      size="4xl"
      footer={
        <div className="flex justify-end w-full">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-sm active:scale-95"
          >
            Đóng hộp thoại
          </button>
        </div>
      }
    >
      <div className="space-y-6 p-1">
        {/* Banner Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-md">
          {/* Decorative Background Circles */}
          <div className="absolute right-0 top-0 -mr-10 -mt-10 w-40 h-40 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 -ml-10 -mb-10 w-24 h-24 rounded-full bg-white/10 blur-lg pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner flex-shrink-0">
                <Landmark className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">{cleanDeletedPrefix(supplier.name)}</h3>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[11px] font-bold tracking-wider uppercase bg-white/25 px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {supplier.supplierGroupId || 'Nhà cung cấp'}
                  </span>
                  <span className="text-white/40 font-bold">•</span>
                  <div className="flex items-center gap-1 text-xs text-white/80 font-mono">
                    <span>Mã: {cleanDeletedPrefix(supplier.code)}</span>
                    <button
                      onClick={() => handleCopy(cleanDeletedPrefix(supplier.code), 'code')}
                      className="p-1 rounded hover:bg-white/15 transition-all active:scale-90"
                      title="Sao chép mã nhà cung cấp"
                    >
                      {copiedField === 'code' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-white/70" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">Trạng thái</span>
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-white shadow-sm ${
                supplier.status === 'ACTIVE'
                  ? 'text-emerald-600'
                  : 'text-rose-500'
              }`}>
                {getStatusLabel(supplier.status)}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Core & Contact Info */}
          <div className="bg-slate-50/40 rounded-2xl border border-slate-100 p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
              <Info className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-black uppercase tracking-wider">Thông tin liên hệ</span>
            </div>

            <div className="space-y-3.5 bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-500">Người đại diện</span>
                </div>
                <span className="text-sm font-semibold text-slate-700">{supplier.contactName || '—'}</span>
              </div>

              <div className="h-px bg-slate-100" />

              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-500">Số điện thoại</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-700">{cleanDeletedPrefix(supplier.phone) || '—'}</span>
                  {supplier.phone && (
                    <button
                      onClick={() => handleCopy(cleanDeletedPrefix(supplier.phone), 'phone')}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                    >
                      {copiedField === 'phone' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-500">Email</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-700">{cleanDeletedPrefix(supplier.email) || '—'}</span>
                  {supplier.email && (
                    <button
                      onClick={() => handleCopy(cleanDeletedPrefix(supplier.email), 'email')}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                    >
                      {copiedField === 'email' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {supplier.website && (
                <>
                  <div className="h-px bg-slate-100" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-400" />
                      <span className="text-xs font-bold text-slate-500">Website</span>
                    </div>
                    <a
                      href={supplier.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-blue-600 hover:underline truncate max-w-[200px]"
                    >
                      {supplier.website}
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Card 2: Geographical Address with 3 line split */}
          <div className="bg-slate-50/40 rounded-2xl border border-slate-100 p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-black uppercase tracking-wider">Địa chỉ hành chính</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm space-y-4">
              <div>
                <span className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Số nhà, đường</span>
                <span className="text-sm font-semibold text-slate-700">{supplier.addressLine || '—'}</span>
              </div>

              {/* Three lines layout to prevent text truncation */}
              <div className="space-y-3">
                <div className="bg-slate-50/50 px-4 py-3 rounded-xl border border-slate-100/60 flex items-center justify-between shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phường/Xã</span>
                  <span className="text-xs font-semibold text-slate-700">{supplier.ward || '—'}</span>
                </div>
                <div className="bg-slate-50/50 px-4 py-3 rounded-xl border border-slate-100/60 flex items-center justify-between shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quận/Huyện</span>
                  <span className="text-xs font-semibold text-slate-700">{supplier.district || '—'}</span>
                </div>
                <div className="bg-slate-50/50 px-4 py-3 rounded-xl border border-slate-100/60 flex items-center justify-between shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tỉnh/Thành phố</span>
                  <span className="text-xs font-semibold text-slate-700">{supplier.province || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Financial Bank Info */}
        <div className="bg-slate-50/40 rounded-2xl border border-slate-100 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
            <Landmark className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-black uppercase tracking-wider">Tài chính & Ngân hàng</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold">Ngân hàng</span>
                <span className="text-sm font-semibold text-slate-700">{supplier.bankName || '—'}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between group">
                <span className="text-xs text-slate-400 font-bold">Số tài khoản</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-bold text-slate-700">{supplier.bankAccountNo || '—'}</span>
                  {supplier.bankAccountNo && (
                    <button
                      onClick={() => handleCopy(supplier.bankAccountNo || '', 'bankAccountNo')}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                    >
                      {copiedField === 'bankAccountNo' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold">Chủ tài khoản</span>
                <span className="text-sm font-semibold text-slate-700 uppercase">{supplier.bankAccountName || '—'}</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold">Đồng tiền thanh toán</span>
                <span className="text-sm font-bold text-emerald-600">{supplier.currencyCode || 'VND'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ghi chú / Mô tả */}
        {supplier.note && (
          <div className="bg-slate-50/30 rounded-2xl border border-slate-100 p-5 space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Ghi chú / Mô tả</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{supplier.note}</p>
          </div>
        )}

        {/* Auditing Information */}
        <div className="bg-slate-50/30 rounded-2xl border border-slate-100 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
            <Activity className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-black uppercase tracking-wider">Kiểm toán & Hệ thống</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm text-xs">
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Người tạo</span>
              <div className="flex">{renderAuditBadge(supplier.createdBy)}</div>
            </div>
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Thời gian tạo</span>
              <span className="font-bold text-slate-700 block mt-0.5">{formatDate(supplier.createdAt)}</span>
            </div>
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Người cập nhật</span>
              <div className="flex">{renderAuditBadge(supplier.updatedBy || undefined)}</div>
            </div>
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Cập nhật cuối</span>
              <span className="font-bold text-slate-700 block mt-0.5">{formatDate(supplier.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
