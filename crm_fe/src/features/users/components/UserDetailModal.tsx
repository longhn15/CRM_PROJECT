import React from 'react';
import Modal from '../../../components/common/Modal';
import { UserCog, Key } from 'lucide-react';
import { User, DepartmentOption } from '../../../types/user';

interface UserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  getStatusLabel: (status: string) => string;
  getStatusBadgeColor: (status: string) => string;
  departments?: DepartmentOption[];
}

export default function UserDetailModal({
  isOpen,
  onClose,
  selectedUser,
  getStatusLabel,
  getStatusBadgeColor,
  departments
}: UserDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thông tin chi tiết người dùng"
      size="5xl"
      footer={
        <div className="flex justify-end w-full">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Đóng
          </button>
        </div>
      }
    >
      <div className="p-8">
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
          <div className="p-8 bg-slate-50/50">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Column 1: Basic Info */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <UserCog className="w-5 h-5 text-primary-brand" />
                  <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin cơ bản</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Tên đăng nhập</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedUser?.username || '—'}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Email</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedUser?.email || '—'}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Họ tên</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedUser?.fullName || '—'}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Số điện thoại</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedUser?.phone || '—'}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Chức vụ</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedUser?.position || '—'}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Phòng ban</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {departments?.find(d => d.id === selectedUser?.departmentId)?.name || '—'}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Trạng thái</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center">
                      {selectedUser ? (
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(selectedUser.status)}`}>
                          {getStatusLabel(selectedUser.status)}
                        </span>
                      ) : '—'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2: Roles */}
              <div className="lg:col-span-5 flex flex-col border border-slate-100 rounded-3xl bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)] h-full">
                <div className="p-6 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 text-primary-brand" />
                    <h3 className="text-lg font-bold text-slate-800 font-headline">Vai trò đã gán</h3>
                  </div>
                </div>
                <div className="p-6 space-y-3 flex-1 overflow-y-auto max-h-[350px]">
                  {selectedUser && selectedUser.roleNames && selectedUser.roleNames.length > 0 ? (
                    selectedUser.roleNames.map((roleName, index) => (
                      <div key={index} className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                        <div className="w-2 h-2 rounded-full bg-primary-brand"></div>
                        <span className="text-sm font-bold text-slate-800">{roleName}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Chưa phân vai trò
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
