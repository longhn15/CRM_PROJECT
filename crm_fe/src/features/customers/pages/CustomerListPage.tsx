import React, { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCw, Trash2, Edit2, RotateCcw, Users, UserCheck, Trash, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer, useRestoreCustomer, useCustomer } from '../../../hooks/useCustomer';
import { Customer } from '../../../types/customer';
import { Button, EmptyState, Pagination, SearchInput } from '../../../components/common';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';
import ConfirmModal from '../../../components/common/ConfirmModal';
import CustomerFormModal, { CustomerFormValues } from '../components/CustomerFormModal';
import CustomerAddressModal from '../components/CustomerAddressModal';

type FormMode = 'create' | 'edit';

const CustomerListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showDeleted, setShowDeleted] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [showAddressesModal, setShowAddressesModal] = useState(false);
  const [addressCustomer, setAddressCustomer] = useState<Customer | null>(null);
  const [editCustomerId, setEditCustomerId] = useState<string | null>(null);

  const { data: customersData, isLoading, isFetching } = useCustomers({
    page: page - 1,
    size,
    keyword: appliedSearchTerm,
    status: showDeleted ? 'DELETED' : statusFilter || undefined,
    includeDeleted: showDeleted || undefined,
  });

  const { data: totalCustomersData } = useCustomers({ page: 0, size: 1, includeDeleted: true });
  const { data: activeCustomersData } = useCustomers({ page: 0, size: 1, includeDeleted: true, status: 'ACTIVE' });
  const { data: deletedCustomersData } = useCustomers({ page: 0, size: 1, includeDeleted: true, status: 'DELETED' });

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const deleteMutation = useDeleteCustomer();
  const restoreMutation = useRestoreCustomer();
  const { data: addressCustomerDetail } = useCustomer(addressCustomer?.id || '');
  const { data: editCustomerDetail } = useCustomer(editCustomerId || '');

  const customers = customersData?.content ?? [];
  const totalPages = customersData?.totalPages ?? 0;
  const totalElements = customersData?.totalElements ?? 0;

  const totalCustomers = totalCustomersData?.totalElements ?? 0;
  const activeCustomers = activeCustomersData?.totalElements ?? 0;
  const deletedCustomers = deletedCustomersData?.totalElements ?? 0;

  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setPage(1);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      if (normalized !== appliedSearchTerm) {
        setAppliedSearchTerm(normalized);
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, appliedSearchTerm]);

  // Compute the initial form values dynamically based on selected customer details
  const initialFormData = useMemo<CustomerFormValues>(() => {
    if (formMode === 'edit' && isFormOpen) {
      const source = editCustomerDetail || selectedCustomer;
      if (source) {
        return {
          fullName: source.fullName ?? '',
          phone: (source as any).phone ?? '',
          email: source.email ?? '',
          genderCode: (source as any).genderCode ?? '',
          dob: (source as any).dob ?? '',
        };
      }
    }
    return { fullName: '', phone: '', email: '', genderCode: '', dob: '' };
  }, [formMode, selectedCustomer, editCustomerDetail, isFormOpen]);

  const resetFilters = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setShowDeleted(false);
    setPage(1);
  };

  const openCreate = () => {
    setFormMode('create');
    setSelectedCustomer(null);
    setIsFormOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setFormMode('edit');
    setSelectedCustomer(customer);
    setEditCustomerId(customer.id);
    setIsFormOpen(true);
  };

  const openRestore = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowRestoreModal(true);
  };

  const openDelete = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowDeleteModal(true);
  };

  const openViewAddresses = (customer: Customer) => {
    setAddressCustomer(customer);
    setShowAddressesModal(true);
  };

  const handleDeleteCustomer = async () => {
    if (!selectedCustomer) return;
    try {
      await deleteMutation.mutateAsync(selectedCustomer.id);
      toast.success('Xóa khách hàng thành công');
      setShowDeleteModal(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Xóa khách hàng thất bại');
    }
  };

  const handleRestoreCustomer = async () => {
    if (!selectedCustomer) return;
    try {
      await restoreMutation.mutateAsync(selectedCustomer.id);
      toast.success('Khôi phục khách hàng thành công');
      setShowRestoreModal(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Khôi phục khách hàng thất bại');
    }
  };

  const handleSubmit = async (values: CustomerFormValues) => {
    setGeneralError(null);

    const payload: any = {
      fullName: values.fullName.trim(),
      phone: values.phone?.trim() || undefined,
      email: values.email?.trim() || undefined,
      genderCode: values.genderCode || undefined,
      dob: values.dob || undefined,
    };

    try {
      if (formMode === 'create') {
        const created = await createMutation.mutateAsync(payload);
        toast.success(`Tạo khách hàng thành công${(created as any)?.code ? ` - ${(created as any).code}` : ''}`);
      } else if (selectedCustomer) {
        await updateMutation.mutateAsync({ id: selectedCustomer.id, data: payload });
        toast.success('Cập nhật khách hàng thành công');
      }
      setIsFormOpen(false);
      setEditCustomerId(null);
    } catch (error: any) {
      const backendErrors =
        (error?.response?.data?.errors as Record<string, string> | undefined) ||
        (error?.response?.data?.data?.errors as Record<string, string> | undefined);
      if (backendErrors) {
        const mappedErrors = Object.values(backendErrors).join(', ');
        setGeneralError(mappedErrors || 'Đã xảy ra lỗi kiểm tra từ hệ thống.');
        return;
      }
      setGeneralError(error?.response?.data?.message || 'Lưu khách hàng thất bại');
    }
  };

  const handleSaveAddresses = async (updatedAddresses: any[]) => {
    if (!addressCustomer) return;
    try {
      const payload = {
        addresses: updatedAddresses
      };
      await updateMutation.mutateAsync({ id: addressCustomer.id, data: payload });
      toast.success('Cập nhật danh sách địa chỉ nhận hàng thành công');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Cập nhật địa chỉ nhận hàng thất bại');
      throw error;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Hoạt động';
      case 'INACTIVE': return 'Không hoạt động';
      case 'BLOCKED': return 'Bị khóa';
      case 'DELETED': return 'Đã xóa';
      default: return status;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-500/10 text-emerald-600';
      case 'INACTIVE': return 'bg-slate-500/10 text-slate-600';
      case 'BLOCKED': return 'bg-amber-500/10 text-amber-600';
      case 'DELETED': return 'bg-rose-500/10 text-rose-600';
      default: return 'bg-slate-500/10 text-slate-600';
    }
  };

  const actionsForRow = (customer: Customer): MenuAction[] => {
    if (customer.status === 'DELETED') {
      return [
        { label: 'Địa chỉ nhận hàng', icon: <MapPin className="w-4 h-4" />, onClick: () => openViewAddresses(customer), color: 'info' },
        { label: 'Khôi phục', icon: <RotateCcw className="w-4 h-4" />, onClick: () => openRestore(customer), color: 'success' },
      ];
    }

    return [
      { label: 'Địa chỉ nhận hàng', icon: <MapPin className="w-4 h-4" />, onClick: () => openViewAddresses(customer), color: 'info' },
      { label: 'Chỉnh sửa', icon: <Edit2 className="w-4 h-4" />, onClick: () => openEdit(customer) },
      { label: 'Xóa', icon: <Trash2 className="w-4 h-4" />, onClick: () => openDelete(customer), color: 'error' },
    ];
  };

  return (
    <>
      <div className="flex flex-col h-full bg-surface-container-lowest max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <IamBreadcrumbs
          items={[
            { label: 'Hệ thống', to: '/dashboard' },
          ]}
          currentLabel="Khách hàng"
        />

        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">Hồ sơ khách hàng</h1>
              <p className="mt-1 text-sm text-on-surface/60 font-body">Quản lý hồ sơ khách hàng, phân nhóm và thiết lập sổ địa chỉ nhận hàng.</p>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                onClick={() => {
                  setShowDeleted((prev) => !prev);
                  setStatusFilter('');
                  setPage(1);
                }}
                className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${showDeleted
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 hover:bg-rose-500/20'
                  : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                  }`}
                title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
              >
                <span className="material-symbols-outlined">delete</span>
                {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
              </button>

              <button
                className="flex items-center justify-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 cursor-pointer border-0"
                onClick={openCreate}
                type="button"
              >
                <span className="material-symbols-outlined whitespace-nowrap">add</span>
                Tạo khách hàng
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3 font-inter">
            <div className="p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface/60">Tổng khách hàng</p>
                  <h3 className="text-2xl font-bold text-on-surface mt-1">{totalCustomers}</h3>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface/60">Đang hoạt động</p>
                  <h3 className="text-2xl font-bold text-on-surface mt-1">{activeCustomers}</h3>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600">
                  <Trash className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface/60">Đã xóa tạm thời</p>
                  <h3 className="text-2xl font-bold text-on-surface mt-1">{deletedCustomers}</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.02)] mb-6 transition-all duration-500">
            <div className="flex flex-col md:flex-row gap-3 items-center">
              {/* Search input */}
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm khách hàng theo mã hoặc họ tên..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                />
              </div>

              {/* Status Select */}
              <div className="relative group w-full md:w-56">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">filter_list</span>
                </div>
                <select
                  className={`w-full pl-11 pr-10 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  value={statusFilter}
                  disabled={showDeleted}
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Không hoạt động</option>
                  <option value="BLOCKED">Bị khóa</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>

              {/* Reset filter button */}
              <button
                onClick={resetFilters}
                className="w-full md:w-auto px-5 py-3 flex items-center justify-center gap-2 rounded-xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm cursor-pointer border-0"
                title="Làm mới bộ lọc"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">restart_alt</span>
                <span>Làm mới</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
            {isFetching && (
              <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                <span>Đang đồng bộ dữ liệu...</span>
              </div>
            )}

            {isLoading && !customersData ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : customers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-brand text-[32px]">
                    contact_page
                  </span>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-on-surface">
                    {showDeleted ? 'Không tìm thấy khách hàng nào' : 'Chưa có khách hàng nào'}
                  </p>
                  <p className="text-sm text-on-surface/50">
                    {showDeleted ? 'Thùng rác trống hoặc không có khách hàng khớp bộ lọc.' : 'Hãy khởi tạo hồ sơ khách hàng đầu tiên để bắt đầu lưu trữ thông tin.'}
                  </p>
                </div>
                {!showDeleted && (
                  <button
                    className="flex items-center justify-center gap-2 px-5 py-2.5 mt-2 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 cursor-pointer border-0 text-sm"
                    onClick={openCreate}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    Tạo khách hàng
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-outline-variant/10 bg-surface-container-low/20">
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Mã KH</th>
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Họ và Tên</th>
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Số điện thoại</th>
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Giới tính</th>
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Ngày sinh</th>
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Trạng thái</th>
                      <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => {
                      const customerCode = customer.code ?? customer.customerCode;
                      const customerPhone = customer.phone ?? customer.phoneNumber;

                      return (
                        <tr key={customer.id} className="border-b border-outline-variant/5 hover:bg-surface-container-low/30 transition-colors">
                          <td className="px-6 py-4 align-middle font-bold text-slate-800">{customerCode}</td>
                          <td className="px-6 py-4 align-middle">
                            <div className="font-bold text-slate-950">{customer.fullName}</div>
                          </td>
                          <td className="px-6 py-4 align-middle text-on-surface/70 font-semibold">{customerPhone ?? '—'}</td>
                          <td className="px-6 py-4 align-middle text-on-surface/70">
                            {customer.genderCode === 'MALE' ? 'Nam' : customer.genderCode === 'FEMALE' ? 'Nữ' : customer.genderCode === 'OTHER' ? 'Khác' : '—'}
                          </td>
                          <td className="px-6 py-4 align-middle text-on-surface/70 font-medium">
                            {customer.dob ? new Date(customer.dob).toLocaleDateString('vi-VN') : '—'}
                          </td>
                          <td className="px-6 py-4 align-middle">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(customer.status)}`}>
                              {getStatusLabel(customer.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 align-middle text-right">
                            <div className="inline-flex items-center gap-2" data-menuid={customer.id}>
                              <ActionMenu actions={actionsForRow(customer)} data={customer} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <Pagination
                  currentPage={page}
                  pageSize={size}
                  totalPage={totalPages}
                  totalElements={totalElements}
                  handlePagination={(nextPage) => setPage(nextPage)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Basic Customer Creation & Editing Form */}
      <CustomerFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditCustomerId(null);
          setGeneralError(null);
        }}
        formMode={formMode}
        initialData={initialFormData}
        generalError={generalError}
        isPending={createMutation.isPending || updateMutation.isPending}
        onSubmit={handleSubmit}
        selectedCustomer={selectedCustomer}
      />

      {/* Customer Addresses CRUD Management */}
      <CustomerAddressModal
        isOpen={showAddressesModal}
        onClose={() => {
          setShowAddressesModal(false);
          setAddressCustomer(null);
        }}
        customer={addressCustomerDetail || addressCustomer}
        onSave={handleSaveAddresses}
        isSaving={updateMutation.isPending}
      />

      {/* Soft Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Xóa khách hàng"
        description={`Bạn có chắc chắn muốn xóa khách hàng ${selectedCustomer?.fullName || ''}? Hồ sơ này sẽ được chuyển vào thùng rác tạm thời.`}
        onConfirm={handleDeleteCustomer}
        isLoading={deleteMutation.isPending}
        confirmLabel="Xóa khách hàng"
        variant="danger"
      />

      {/* Restore Confirmation Modal */}
      <ConfirmModal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        title="Khôi phục khách hàng"
        description={`Bạn có chắc chắn muốn khôi phục khách hàng ${selectedCustomer?.fullName || ''}? Tài khoản khách hàng này sẽ được khôi phục về trạng thái hoạt động bình thường.`}
        onConfirm={handleRestoreCustomer}
        isLoading={restoreMutation.isPending}
        confirmLabel="Khôi phục khách hàng"
        variant="success"
      />
    </>
  );
};

export default CustomerListPage;