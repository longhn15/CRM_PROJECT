import React, { useState } from 'react';
import Modal from '../../../components/common/Modal';
import { Store as StoreInterface } from '../../../types/store';
import { Store as StoreIcon, Clock, Phone, Mail, MapPin, Calendar, Copy, Check, User, Activity } from 'lucide-react';
import { formatDate, formatTimeToHHMM } from '../../../utils/format';

interface StoreDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreInterface | null;
}

export default function StoreDetailModal({
  isOpen,
  onClose,
  store,
}: StoreDetailModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!store) return null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'Hoạt động';
      case 'INACTIVE':
        return 'Không hoạt động';
      case 'MAINTENANCE':
        return 'Bảo trì';
      case 'CLOSED':
        return 'Đóng cửa';
      case 'DELETED':
        return 'Đã xóa';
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
      case 'MAINTENANCE':
        return 'bg-amber-50 text-amber-700 border border-amber-200/50';
      case 'CLOSED':
        return 'bg-rose-50 text-rose-700 border border-rose-200/50';
      case 'DELETED':
        return 'bg-rose-50 text-rose-700 border border-rose-200/50';
      default:
        return 'bg-slate-50 text-slate-400 border border-slate-200/50';
    }
  };

  const getTypeLabel = (type: string) => {
    return type === 'MAIN_STORE' ? 'Cửa hàng chính' : 'Chi nhánh';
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
      title="Thông tin chi tiết cửa hàng"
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
                <StoreIcon className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">{store.name || '—'}</h3>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[11px] font-bold tracking-wider uppercase bg-white/25 px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {getTypeLabel(store.type)}
                  </span>
                  <span className="text-white/40 font-bold">•</span>
                  <div className="flex items-center gap-1 text-xs text-white/80 font-mono">
                    <span>Mã: {store.code}</span>
                    <button
                      onClick={() => handleCopy(store.code, 'code')}
                      className="p-1 rounded hover:bg-white/15 transition-all active:scale-90"
                      title="Sao chép mã cửa hàng"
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
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">Trạng thái hiện tại</span>
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-white shadow-sm ${
                store.status === 'ACTIVE'
                  ? 'text-emerald-600'
                  : store.status === 'MAINTENANCE'
                  ? 'text-amber-500'
                  : 'text-rose-500'
              }`}>
                {getStatusLabel(store.status)}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Operational Hours & Contact */}
          <div className="bg-slate-50/40 rounded-2xl border border-slate-100 p-5 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-black uppercase tracking-wider">Vận hành & Liên hệ</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-xl border border-slate-100/80 shadow-sm col-span-1">
                <span className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Giờ mở cửa</span>
                <span className="text-sm font-bold text-slate-800">{formatTimeToHHMM(store.openedAt)}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100/80 shadow-sm col-span-1">
                <span className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Giờ đóng cửa</span>
                <span className="text-sm font-bold text-slate-800">{formatTimeToHHMM(store.closedAt)}</span>
              </div>
            </div>

            <div className="space-y-3.5 bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-500">Số điện thoại</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-700">{store.phone || '—'}</span>
                  {store.phone && (
                    <button
                      onClick={() => handleCopy(store.phone || '', 'phone')}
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
                  <span className="text-sm font-semibold text-slate-700">{store.email || '—'}</span>
                  {store.email && (
                    <button
                      onClick={() => handleCopy(store.email || '', 'email')}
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
            </div>
          </div>

          {/* Card 2: Geographical Address */}
          <div className="bg-slate-50/40 rounded-2xl border border-slate-100 p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-black uppercase tracking-wider">Vị trí địa lý</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm space-y-4">
              <div>
                <span className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Địa chỉ chi tiết</span>
                <span className="text-sm font-semibold text-slate-700">{store.addressLine || '—'}</span>
              </div>
              <div className="space-y-3">
                <div className="bg-slate-50/50 px-4 py-3 rounded-xl border border-slate-100/60 flex items-center justify-between shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phường/Xã</span>
                  <span className="text-xs font-semibold text-slate-700">{store.ward || '—'}</span>
                </div>
                <div className="bg-slate-50/50 px-4 py-3 rounded-xl border border-slate-100/60 flex items-center justify-between shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quận/Huyện</span>
                  <span className="text-xs font-semibold text-slate-700">{store.district || '—'}</span>
                </div>
                <div className="bg-slate-50/50 px-4 py-3 rounded-xl border border-slate-100/60 flex items-center justify-between shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tỉnh/Thành phố</span>
                  <span className="text-xs font-semibold text-slate-700">{store.province || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Auditing Information */}
        <div className="bg-slate-50/30 rounded-2xl border border-slate-100 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800">
            <Activity className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-black uppercase tracking-wider">Kiểm toán & Hệ thống</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-100/80 shadow-sm text-xs">
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Người tạo</span>
              <div className="flex">{renderAuditBadge(store.createdBy)}</div>
            </div>
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Thời gian tạo</span>
              <span className="font-bold text-slate-700 block mt-0.5">{formatDate(store.createdAt)}</span>
            </div>
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Người cập nhật</span>
              <div className="flex">{renderAuditBadge(store.updatedBy || undefined)}</div>
            </div>
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-slate-400 uppercase">Cập nhật cuối</span>
              <span className="font-bold text-slate-700 block mt-0.5">{formatDate(store.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
