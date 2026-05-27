import React from 'react';
import Modal from '../../../components/common/Modal';
import { UserCog, Building2 } from 'lucide-react';
import { Staff } from '../../../types/staff';

interface StaffDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedStaff: Staff | null;
  getStatusBadgeColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
}

export default function StaffDetailModal({
  isOpen,
  onClose,
  selectedStaff,
  getStatusBadgeColor,
  getStatusLabel
}: StaffDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thông tin chi tiết nhân viên"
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Basic Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <UserCog className="w-5 h-5 text-primary-brand" />
                  <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin chung</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Họ và tên</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedStaff?.fullName || '—'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Số điện thoại</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedStaff?.phone || '—'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Ngày sinh</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedStaff?.dob ? new Date(selectedStaff.dob).toLocaleDateString('vi-VN') : '—'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Địa chỉ</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedStaff?.address || '—'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Department & Status */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <Building2 className="w-5 h-5 text-primary-brand" />
                  <h3 className="text-lg font-bold text-slate-800 font-headline">Công tác</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Phòng ban</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedStaff?.departmentName || '—'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Chức vụ</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedStaff?.position || '—'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Trạng thái</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm flex items-center">
                        {selectedStaff ? (
                          <span className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(selectedStaff.status)}`}>
                            {getStatusLabel(selectedStaff.status)}
                          </span>
                        ) : '—'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Ngày vào làm</label>
                    <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                      {selectedStaff?.joiningDate ? new Date(selectedStaff.joiningDate).toLocaleDateString('vi-VN') : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
