import React from 'react';
import { Key, UserCog } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { DepartmentOption } from '../../../types/user';

type UserFormState = {
  username: string;
  email: string;
  fullName: string;
  phone: string;
  position: string;
  departmentId: string;
  roleIds: string[];
};

type UserFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  formData: UserFormState;
  formErrors: Record<string, string>;
  roleSearch: string;
  setRoleSearch: (value: string) => void;
  departments?: DepartmentOption[];
  filteredRoles: Array<{ id: string; name: string; description?: string | null }>;
  onNavigateRoles: () => void;
  onSubmit: () => void;
  isPending: boolean;
  setFormData: React.Dispatch<React.SetStateAction<UserFormState>>;
};

const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  mode,
  formData,
  formErrors,
  roleSearch,
  setRoleSearch,
  departments,
  filteredRoles,
  onNavigateRoles,
  onSubmit,
  isPending,
  setFormData,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Tạo người dùng mới' : 'Chỉnh sửa người dùng'}
      size="5xl"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/50 hover:text-error-brand hover:bg-error-brand/5 transition-all"
            onClick={onClose}
            type="button"
          >
            Hủy
          </button>
          <button
            className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
            disabled={isPending}
            onClick={onSubmit}
            type="button"
          >
            {isPending ? 'Đang xử lý...' : mode === 'create' ? 'Tạo người dùng' : 'Cập nhật'}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {formErrors.general ? (
          <div className="rounded-xl border border-error-brand/20 bg-error-brand/5 px-4 py-3 text-sm text-error-brand flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span>{formErrors.general}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <UserCog className="w-5 h-5 text-primary-brand" />
              <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin cơ bản</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Tên đăng nhập</label>
                <input
                  className={`w-full bg-slate-50 border ${formErrors.username ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                  type="text"
                  placeholder="Nhập tên đăng nhập..."
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={mode === 'edit'}
                />
                {formErrors.username && <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1"><span className="material-symbols-outlined text-xs">error</span>{formErrors.username}</p>}
              </div>

              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Email</label>
                <input
                  className={`w-full bg-slate-50 border ${formErrors.email ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
                  type="email"
                  placeholder="john@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                {formErrors.email && <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1"><span className="material-symbols-outlined text-xs">error</span>{formErrors.email}</p>}
              </div>

              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Họ tên</label>
                <input
                  className={`w-full bg-slate-50 border ${formErrors.fullName ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  disabled={mode === 'edit'}
                />
                {formErrors.fullName && <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1"><span className="material-symbols-outlined text-xs">error</span>{formErrors.fullName}</p>}
              </div>

              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Số điện thoại</label>
                <input
                  className={`w-full bg-slate-50 border ${formErrors.phone ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                  type="tel"
                  placeholder="0901234567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={mode === 'edit'}
                />
                {formErrors.phone && <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1"><span className="material-symbols-outlined text-xs">error</span>{formErrors.phone}</p>}
              </div>

              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Chức vụ</label>
                <input
                  className="w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70"
                  type="text"
                  placeholder="e.g. Trưởng phòng Kinh doanh"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  disabled={mode === 'edit'}
                />
              </div>

              <div className="col-span-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Phòng ban</label>
                <div className="relative">
                  <select
                    className={`w-full bg-slate-50 border ${formErrors.departmentId ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    disabled={mode === 'edit'}
                  >
                    <option value="">Chọn phòng ban</option>
                    {departments?.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name} ({department.code})
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                </div>
                {formErrors.departmentId && <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1"><span className="material-symbols-outlined text-xs">error</span>{formErrors.departmentId}</p>}
              </div>
            </div>

            {mode === 'edit' ? (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-primary-brand/[0.04] border border-primary-brand/10 text-xs text-primary-brand font-medium">
                <span className="material-symbols-outlined text-sm mt-0.5">info</span>
                <p className="leading-relaxed">Ở chế độ chỉnh sửa, hệ thống hiện hỗ trợ cập nhật <strong>Email</strong> và <strong>Vai trò</strong>. Các thông tin định danh khác không thể chỉnh sửa.</p>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5 flex flex-col border border-slate-100 rounded-3xl bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="p-6 pb-4">
              <div className="flex items-center gap-3 mb-4">
                <Key className="w-5 h-5 text-primary-brand" />
                <h3 className="text-lg font-bold text-slate-800 font-headline">Gán vai trò</h3>
              </div>

              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
                <input
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-transparent rounded-xl text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none"
                  placeholder="Tìm kiếm vai trò..."
                  type="text"
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="px-6 pb-6 space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {filteredRoles.length > 0 ? (
                filteredRoles.map((role) => {
                  const isChecked = formData.roleIds.includes(role.id);
                  return (
                    <label
                      key={role.id}
                      className={`flex items-start gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${isChecked ? 'border-primary-brand bg-primary-brand/[0.03]' : 'border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200'}`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        className="mt-1 rounded border-slate-300 text-primary-brand focus:ring-primary-brand h-5 w-5 cursor-pointer"
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData((prev) => ({
                            ...prev,
                            roleIds: checked ? [...prev.roleIds, role.id] : prev.roleIds.filter((r) => r !== role.id),
                          }));
                        }}
                      />
                      <div>
                        <div className={`text-sm font-bold transition-colors ${isChecked ? 'text-primary-brand' : 'text-slate-900'}`}>{role.name}</div>
                        <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">{role.description || `Vai trò ${role.name} trong hệ thống CRM.`}</div>
                      </div>
                    </label>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-wider">Không tìm thấy vai trò phù hợp</div>
              )}
            </div>

            <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-primary-brand font-bold">
                <span className="material-symbols-outlined text-[16px]">done_all</span>
                <span>{formData.roleIds.length} vai trò đã chọn</span>
              </div>
              <button type="button" onClick={onNavigateRoles} className="font-bold text-primary-brand hover:underline flex items-center gap-1 transition-all">
                <span className="material-symbols-outlined text-[16px]">add</span>
                Tạo vai trò mới
              </button>
            </div>

            {formErrors.roleId && (
              <div className="px-6 py-2 bg-error-brand/5 border-t border-error-brand/10 text-xs text-error-brand font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-xs">error</span>
                {formErrors.roleId}
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default UserFormModal;
