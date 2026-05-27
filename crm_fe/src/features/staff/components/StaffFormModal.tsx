import React from 'react';
import Modal from '../../../components/common/Modal';
import { UserCog, Building2 } from 'lucide-react';
import { Staff } from '../../../types/staff';

interface Department {
  id: string;
  name: string;
}

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedStaff: Staff | null;
  formData: {
    fullName: string;
    phone: string;
    dob: string;
    address: string;
    position: string;
    departmentId: string;
    status: string;
    joiningDate: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<{
    fullName: string;
    phone: string;
    dob: string;
    address: string;
    position: string;
    departmentId: string;
    status: string;
    joiningDate: string;
  }>>;
  formErrors: Record<string, string>;
  departmentsData?: Department[];
  isPending: boolean;
  onSubmit: () => void;
}

export default function StaffFormModal({
  isOpen,
  onClose,
  selectedStaff,
  formData,
  setFormData,
  formErrors,
  departmentsData,
  isPending,
  onSubmit
}: StaffFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chỉnh sửa thông tin nhân viên"
      size="5xl"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            className="px-6 py-2.5 text-sm font-bold rounded-xl text-slate-500 hover:text-error-brand hover:bg-error-brand/5 transition-all cursor-pointer"
            onClick={onClose}
            type="button"
          >
            Hủy
          </button>
          <button
            className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            disabled={isPending}
            onClick={onSubmit}
            type="button"
          >
            {isPending ? 'Đang cập nhật...' : 'Cập nhật thông tin'}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {formErrors.general && (
          <div className="rounded-xl border border-error-brand/20 bg-error-brand/5 px-4 py-3 text-sm text-error-brand flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span>{formErrors.general}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 col-gap-8">
          {/* Basic Details */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <UserCog className="w-5 h-5 text-primary-brand" />
              <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin chung</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Họ và tên *</label>
                <input
                  className={`w-full bg-slate-50 border ${formErrors.fullName ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
                  type="text"
                  placeholder="Nhập họ và tên..."
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
                {formErrors.fullName && (
                  <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">error</span>
                    {formErrors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Số điện thoại</label>
                  <input
                    className={`w-full bg-slate-50 border ${formErrors.phone ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
                    type="text"
                    placeholder="Số điện thoại..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">error</span>
                      {formErrors.phone}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Ngày sinh</label>
                  <input
                    className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none text-slate-700"
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Địa chỉ</label>
                <input
                  className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none"
                  type="text"
                  placeholder="Nhập địa chỉ..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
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
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Phòng ban *</label>
                <div className="relative">
                  <select
                    className={`w-full bg-slate-50 border ${formErrors.departmentId ? 'border-error-brand/50' : 'border-transparent'} rounded-xl pl-5 pr-10 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none font-bold text-slate-700`}
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  >
                    <option value="">-- Chọn phòng ban --</option>
                    {departmentsData?.map((dep) => (
                      <option key={dep.id} value={dep.id}>{dep.name}</option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">expand_more</span>
                </div>
                {formErrors.departmentId && (
                  <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">error</span>
                    {formErrors.departmentId}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Chức vụ</label>
                  <input
                    className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none"
                    type="text"
                    placeholder="Vị trí làm việc..."
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Trạng thái</label>
                  <div className="relative">
                    <select
                      className="w-full bg-slate-50 border border-transparent rounded-xl pl-5 pr-10 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none font-bold text-slate-700"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="ACTIVE">Đang làm việc</option>
                      <option value="INACTIVE">Không hoạt động</option>
                      <option value="TERMINATED">Đã nghỉ việc</option>
                      <option value="SUSPENDED">Đình chỉ</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">expand_more</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Ngày vào làm</label>
                <input
                  className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none text-slate-700"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
