import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useStaffSearch, useUpdateStaff } from '../../../hooks/useStaff';
import { useDepartments } from '../../../hooks/useUser';
import { Staff, UpdateStaffRequest } from '../../../types/staff';
import Pagination from '../../../components/common/Pagination';
import ActionMenu from '../../../components/common/ActionMenu';
import { Edit, Eye } from 'lucide-react';
import SearchInput from '../../../components/common/SearchInput';
import StaffDetailModal from '../components/StaffDetailModal';
import StaffFormModal from '../components/StaffFormModal';

export default function StaffManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [phoneSearch, setPhoneSearch] = useState(searchParams.get('phone') || '');
  const [appliedPhoneTerm, setAppliedPhoneTerm] = useState(searchParams.get('phone') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [departmentFilter, setDepartmentFilter] = useState<string>(searchParams.get('departmentId') || '');

  const { data: staffsData, isLoading, isFetching } = useStaffSearch({
    page,
    size,
    keyword: appliedSearchTerm,
    phone: appliedPhoneTerm,
    status: statusFilter || undefined,
    departmentId: departmentFilter || undefined,
    includeDeleted: false
  });

  const { data: departmentsData } = useDepartments();
  const updateStaffMutation = useUpdateStaff();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    dob: '',
    address: '',
    position: '',
    departmentId: '',
    status: 'ACTIVE',
    joiningDate: ''
  });

  const staffs = staffsData?.content || [];
  const totalPages = staffsData?.totalPages || 1;
  const totalElements = staffsData?.totalElements || 0;

  // Sync params to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (appliedPhoneTerm) params.phone = appliedPhoneTerm;
    if (statusFilter) params.status = statusFilter;
    if (departmentFilter) params.departmentId = departmentFilter;
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, appliedPhoneTerm, statusFilter, departmentFilter, setSearchParams]);

  const handleOpenEdit = (staff: Staff) => {
    setSelectedStaff(staff);
    setFormData({
      fullName: staff.fullName,
      phone: staff.phone || '',
      dob: staff.dob || '',
      address: staff.address || '',
      position: staff.position || '',
      departmentId: staff.departmentId,
      status: staff.status,
      joiningDate: staff.joiningDate || ''
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleOpenView = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsViewModalOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormErrors({});
    setSelectedStaff(null);
  };

  const validateForm = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    const fullName = formData.fullName.trim();
    const phone = formData.phone.trim();

    if (!fullName) errors.fullName = 'Họ tên bắt buộc';
    if (!formData.departmentId) errors.departmentId = 'Phòng ban bắt buộc';

    if (phone && !/^(0|\+84|84)[35789]\d{8}$/.test(phone)) {
      errors.phone = 'Số điện thoại không đúng định dạng';
    }

    return errors;
  };

  const mapBackendErrorsToForm = (error: any): Record<string, string> => {
    const backendErrors =
      (error?.response?.data?.errors as Record<string, string> | undefined) ||
      (error?.response?.data?.data?.errors as Record<string, string> | undefined);
    if (!backendErrors) return {};

    const mapped: Record<string, string> = {};
    const unknownErrors: string[] = [];
    const knownFormKeys = new Set(['fullName', 'phone', 'departmentId']);

    Object.entries(backendErrors).forEach(([key, value]) => {
      if (knownFormKeys.has(key)) {
        mapped[key] = value;
      } else {
        unknownErrors.push(`${key}: ${value}`);
      }
    });

    if (unknownErrors.length > 0) {
      mapped.general = unknownErrors.join(' | ');
    }

    return mapped;
  };

  const handleUpdateStaff = async () => {
    if (!selectedStaff) return;
    setFormErrors({});
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload: UpdateStaffRequest = {
      ...formData,
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim() || undefined,
      dob: formData.dob || undefined,
      address: formData.address.trim() || undefined,
      position: formData.position.trim() || undefined,
      joiningDate: formData.joiningDate || undefined,
    };

    try {
      await updateStaffMutation.mutateAsync({ staffId: selectedStaff.id, data: payload });
      handleCloseForm();
    } catch (error: any) {
      const backendMapped = mapBackendErrorsToForm(error);
      if (Object.keys(backendMapped).length > 0) {
        setFormErrors(backendMapped);
      }
    }
  };

  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setAppliedPhoneTerm(phoneSearch.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setPhoneSearch('');
    setAppliedPhoneTerm('');
    setStatusFilter('');
    setDepartmentFilter('');
    setPage(1);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearchTerm(searchInput.trim());
      setAppliedPhoneTerm(phoneSearch.trim());
      if (page !== 1) setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, phoneSearch]);

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-success-brand/10 text-success-brand border border-success-brand/20';
      case 'INACTIVE': return 'bg-slate-100 text-slate-500 border border-slate-200';
      case 'TERMINATED': return 'bg-error-brand/10 text-error-brand border border-error-brand/20';
      case 'SUSPENDED': return 'bg-warning-brand/10 text-warning-brand border border-warning-brand/20';
      default: return 'bg-slate-100 text-slate-500 border border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Đang làm việc';
      case 'INACTIVE': return 'Không hoạt động';
      case 'TERMINATED': return 'Đã nghỉ việc';
      case 'SUSPENDED': return 'Đình chỉ';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface-container-lowest max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <IamBreadcrumbs items={[{ label: 'System', to: '/dashboard' }]} currentLabel="Staff Management" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-on-surface tracking-tight font-headline">Quản lý nhân viên</h1>
          <p className="text-sm text-on-surface/60 font-medium">Xem và quản lý thông tin tất cả nhân sự trong hệ thống.</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-outline-variant/20 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col mb-8 p-6 space-y-5 transition-all duration-500">
        {/* Row 1: Primary Search & Actions */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full group relative">
            <SearchInput
              className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
              placeholder="Tìm kiếm nhân viên theo mã hoặc họ tên..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
            />
          </div>
          <button
            onClick={handleReset}
            className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm cursor-pointer"
            title="Làm mới bộ lọc"
          >
            <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">restart_alt</span>
            <span>Làm mới bộ lọc</span>
          </button>
        </div>

        {/* Divider */}
        <div className="h-px bg-outline-variant/5 w-full" />

        {/* Row 2: Secondary Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Phone */}
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
              <span className="material-symbols-outlined text-[20px]">phone</span>
            </div>
            <input
              className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
              placeholder="Tìm theo số điện thoại..."
              type="text"
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
              <span className="material-symbols-outlined text-[20px]">filter_list</span>
            </div>
            <select
              className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang làm việc</option>
              <option value="INACTIVE">Không hoạt động</option>
              <option value="TERMINATED">Đã nghỉ việc</option>
              <option value="SUSPENDED">Đình chỉ</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
              <span className="material-symbols-outlined text-[18px]">expand_more</span>
            </div>
          </div>

          {/* Department Filter */}
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
              <span className="material-symbols-outlined text-[20px]">domain</span>
            </div>
            <select
              className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60"
              value={departmentFilter}
              onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }}
            >
              <option value="">Tất cả phòng ban</option>
              {departmentsData?.map((dep) => (
                <option key={dep.id} value={dep.id}>{dep.name}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
              <span className="material-symbols-outlined text-[18px]">expand_more</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
        {isFetching && (
          <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
            <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
            <span>Đang tải dữ liệu...</span>
          </div>
        )}

        {/* Staff Table */}
        <div className="overflow-x-auto pb-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">Mã NV</th>
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">Họ tên</th>
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">Số điện thoại</th>
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">Phòng ban & Vị trí</th>
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">Ngày vào làm</th>
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">Trạng thái</th>
                <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-slate-500">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <span className="material-symbols-outlined text-4xl mb-3 opacity-50">badge</span>
                      <p className="text-sm font-medium">Không tìm thấy nhân viên nào</p>
                    </div>
                  </td>
                </tr>
              ) : (
                staffs.map((staff: Staff) => (
                  <tr key={staff.id} className="transition-colors hover:bg-primary-brand/[0.02]">
                    <td className="px-6 py-4 text-sm font-bold text-slate-700 whitespace-nowrap">
                      {staff.employeeCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-brand/10 flex items-center justify-center text-sm font-bold text-primary-brand">
                          {staff.fullName.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-bold text-slate-800">{staff.fullName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700 whitespace-nowrap">
                      {staff.phone || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-700">{staff.departmentName}</span>
                        <span className="text-xs text-slate-500">{staff.position || 'Chưa cập nhật chức vụ'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                      {staff.joiningDate ? new Date(staff.joiningDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(staff.status)}`}>
                        {getStatusLabel(staff.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <ActionMenu
                        data={staff}
                        actions={[
                          {
                            label: 'Xem chi tiết',
                            icon: <Eye className="w-4 h-4" />,
                            onClick: () => handleOpenView(staff),
                          },
                          {
                            label: 'Chỉnh sửa thông tin',
                            icon: <Edit className="w-4 h-4" />,
                            onClick: () => handleOpenEdit(staff),
                          }
                        ]}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalElements > 0 && (
          <div className="p-4 border-t border-outline-variant/10 bg-surface-container-lowest/50">
            <Pagination
              currentPage={page}
              pageSize={size}
              totalPage={totalPages}
              totalElements={totalElements}
              handlePagination={setPage}
            />
          </div>
        )}
      </div>

      <StaffDetailModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        selectedStaff={selectedStaff}
        getStatusBadgeColor={getStatusBadgeColor}
        getStatusLabel={getStatusLabel}
      />

      <StaffFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        selectedStaff={selectedStaff}
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
        departmentsData={departmentsData}
        isPending={updateStaffMutation.isPending}
        onSubmit={handleUpdateStaff}
      />
    </div>
  );
}
