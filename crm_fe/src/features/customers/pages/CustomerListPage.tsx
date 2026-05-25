import React, { useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2, Edit2, RotateCcw, Users, UserCheck, Trash, MapPin, Phone, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer, useRestoreCustomer, useCheckEmailExists, useCustomer } from '../../../hooks/useCustomer';
import { Customer } from '../../../types/customer';
import { Button, EmptyState, Modal, Pagination, SearchInput } from '../../../components/common';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';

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
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddressesModal, setShowAddressesModal] = useState(false);
  const [addressCustomer, setAddressCustomer] = useState<Customer | null>(null);
  const [editCustomerId, setEditCustomerId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    genderCode: '',
    dob: '',
    addresses: [] as any[],
  });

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
  const emailExistsQuery = useCheckEmailExists(formData.email.trim(), selectedCustomer?.id);
  const { data: addressCustomerDetail, isLoading: isLoadingAddresses } = useCustomer(addressCustomer?.id || '');
  const { data: editCustomerDetail, isLoading: isLoadingEditCustomer } = useCustomer(editCustomerId || '');

  const customers = customersData?.content ?? [];
  const totalPages = customersData?.totalPages ?? 0;
  const totalElements = customersData?.totalElements ?? 0;

  const totalCustomers = totalCustomersData?.totalElements ?? 0;
  const activeCustomers = activeCustomersData?.totalElements ?? 0;
  const deletedCustomers = deletedCustomersData?.totalElements ?? 0;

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

  useEffect(() => {
    if (formMode === 'edit' && isFormOpen) {
      const source = editCustomerDetail || selectedCustomer;
      if (!source) return;

      setFormData({
        fullName: source.fullName ?? '',
        phone: (source as any).phone ?? '',
        email: source.email ?? '',
        genderCode: (source as any).genderCode ?? '',
        dob: (source as any).dob ?? '',
        addresses: source.addresses ?? [],
      });
      setFormErrors({});
      return;
    }

    if (formMode === 'create' && isFormOpen) {
      setFormData({ fullName: '', phone: '', email: '', genderCode: '', dob: '', addresses: [] });
      setFormErrors({});
    }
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
    restoreMutation.mutate(customer.id, {
      onSuccess: () => toast.success('Khôi phục khách hàng thành công'),
      onError: (error: any) => toast.error(error?.response?.data?.message || 'Khôi phục khách hàng thất bại'),
    });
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

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = 'Họ tên bắt buộc';
    if (formData.phone && !/^(0|\+84|84)[0-9]{9,10}$/.test(formData.phone)) errors.phone = 'Số điện thoại không hợp lệ';
    if (formData.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.email)) errors.email = 'Email không hợp lệ';
    return errors;
  };

  const handleSubmit = async () => {
    setFormErrors({});
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (formData.email) {
      const exists = emailExistsQuery.data;
      if (exists) {
        setFormErrors({ email: 'Email đã được sử dụng' });
        return;
      }
    }

    const payload: any = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim() || undefined,
      email: formData.email.trim() || undefined,
      genderCode: formData.genderCode || undefined,
      dob: formData.dob || undefined,
      addresses: formData.addresses || undefined,
    };

    try {
      if (formMode === 'create') {
        const created = await createMutation.mutateAsync(payload);
        toast.success(`Tạo khách hàng thành công${(created as any)?.code ? ` - ${ (created as any).code }` : ''}`);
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
        const mapped: Record<string, string> = {};
        Object.entries(backendErrors).forEach(([key, value]) => {
          if (key === 'phone' || key === 'email' || key === 'fullName' || key === 'addresses') {
            mapped[key] = value;
          }
        });
        setFormErrors(mapped);
        return;
      }
      toast.error(error?.response?.data?.message || 'Lưu khách hàng thất bại');
    }
  };

  const updateField = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const addAddress = () => {
    const localId =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    setFormData((prev) => ({
      ...prev,
      addresses: [...prev.addresses, { id: localId, recipientName: '', phone: '', addressLine: '', ward: '', district: '', province: '', isDefault: false }],
    }));
  };

  const removeAddress = (id: string) => {
    setFormData((prev) => ({ ...prev, addresses: prev.addresses.filter((a: any) => a.id !== id) }));
  };

  const updateAddress = (id: string, key: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a: any) => (a.id === id ? { ...a, [key]: value } : a)),
    }));
  };

  const setDefaultAddress = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a: any) => ({
        ...a,
        isDefault: a.id === id,
      })),
    }));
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
        { label: 'Xem danh sách nhận hàng', icon: <MapPin className="w-4 h-4" />, onClick: () => openViewAddresses(customer), color: 'info', requiredPermission: 'CUSTOMER:READ' },
        { label: 'Khôi phục', icon: <RotateCcw className="w-4 h-4" />, onClick: () => openRestore(customer), color: 'success', requiredPermission: 'CUSTOMER:RESTORE' },
      ];
    }

    return [
      { label: 'Xem danh sách nhận hàng', icon: <MapPin className="w-4 h-4" />, onClick: () => openViewAddresses(customer), color: 'info', requiredPermission: 'CUSTOMER:READ' },
      { label: 'Chỉnh sửa', icon: <Edit2 className="w-4 h-4" />, onClick: () => openEdit(customer), requiredPermission: 'CUSTOMER:UPDATE' },
      { label: 'Xóa', icon: <Trash2 className="w-4 h-4" />, onClick: () => openDelete(customer), color: 'error', requiredPermission: 'CUSTOMER:DELETE' },
    ];
  };

  if (isLoading && !customersData) {
    return (
      <div className="p-8 lg:px-12 animate-in fade-in duration-500">
        <div className="flex items-center justify-center h-64">
          <div className="text-on-surface/60">Đang tải...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div>
      <IamBreadcrumbs
        items={[
          { label: 'System', to: '/dashboard' },
          { label: 'Customers', to: '/customers' },
        ]}
        currentLabel={showDeleted ? 'Thùng rác khách hàng' : 'Quản lý khách hàng'}
      />

      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">Customer Management</h1>
            <p className="mt-1 text-sm text-on-surface/60 font-body">Quản lý khách hàng, trạng thái hoạt động và thùng rác.</p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              onClick={() => {
                setShowDeleted((prev) => !prev);
                setStatusFilter('');
                setPage(1);
              }}
              className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-2 ${showDeleted
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 hover:bg-rose-500/20'
                : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                }`}
              title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
            >
              <span className="material-symbols-outlined">delete</span>
              {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
            </button>

            <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={openCreate}>
              Tạo khách hàng
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3 font-inter">
          <div className="w-full p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-on-surface/60">Tổng customer</p>
                <h3 className="text-2xl font-bold text-on-surface">{totalCustomers}</h3>
              </div>
            </div>
          </div>

          <div className="w-full p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-on-surface/60">Tổng đang hoạt động</p>
                <h3 className="text-2xl font-bold text-on-surface">{activeCustomers}</h3>
              </div>
            </div>
          </div>

          <div className="w-full p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600">
                <Trash className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-on-surface/60">Đã xóa</p>
                <h3 className="text-2xl font-bold text-on-surface">{deletedCustomers}</h3>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
          <div className="w-full flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 w-full group relative">
              <SearchInput
                placeholder="Tìm theo tên, mã, email, số điện thoại..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
              />
            </div>
            <button
              onClick={resetFilters}
              className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
              title="Đặt lại bộ lọc"
              type="button"
            >
              <RefreshCw className="w-4 h-4 transition-transform duration-500 group-hover:rotate-180" />
              <span>Làm mới bộ lọc</span>
            </button>
          </div>

          <div className="h-px bg-outline-variant/5 w-full" />

          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative group w-full">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                <span className="material-symbols-outlined text-[20px]">filter_list</span>
              </div>
              <select
                className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60 appearance-none"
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

            <div className="flex w-full items-center justify-between rounded-xl bg-surface-container-low/40 px-4 py-3 border border-transparent">
              <div>
                <p className="text-sm font-bold text-on-surface">Kết quả</p>
                <p className="text-xs text-on-surface/50">{isFetching ? 'Đang tải dữ liệu...' : `Hiển thị ${totalElements} khách hàng`}</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${showDeleted ? 'bg-rose-500/10 text-rose-600' : 'bg-emerald-500/10 text-emerald-600'}`}>
                {showDeleted ? 'Thùng rác' : 'Danh sách hoạt động'}
              </div>
            </div>
          </div>
        </div>

        {isFetching ? (
          <div className="px-6 py-2 text-xs font-bold tracking-widest uppercase text-on-surface/40 border-b border-outline-variant/10 bg-surface-container-low/20">
            Đang cập nhật danh sách...
          </div>
        ) : null}

        <div className="bg-white rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] overflow-hidden">
          {customers.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title={showDeleted ? 'Không có khách hàng trong thùng rác' : 'Chưa có khách hàng nào'}
                description={showDeleted ? 'Không có khách hàng đã xóa để khôi phục.' : 'Hãy tạo khách hàng đầu tiên để bắt đầu quản lý.'}
                action={<Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Tạo khách hàng</Button>}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-outline-variant/10 bg-surface-container-low/20">
                    <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Code</th>
                    <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Tên</th>
                    <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Số điện thoại</th>
                    <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Email</th>
                    <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40">Trạng thái</th>
                    <th className="px-6 py-4 text-xs font-black tracking-[0.18em] uppercase text-on-surface/40 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    (() => {
                      const customerCode = customer.code ?? customer.customerCode;
                      const customerPhone = customer.phone ?? customer.phoneNumber;

                      return (
                    <tr key={customer.id} className="border-b border-outline-variant/5 hover:bg-surface-container-low/30 transition-colors">
                      <td className="px-6 py-4 align-top font-bold text-on-surface">{customerCode}</td>
                      <td className="px-6 py-4 align-top">
                        <div className="font-bold text-on-surface">{customer.fullName}</div>
                        <div className="text-xs text-on-surface/50">{(customer as any).genderCode || '-'}</div>
                      </td>
                      <td className="px-6 py-4 align-top text-on-surface/70">{customerPhone ?? '-'}</td>
                      <td className="px-6 py-4 align-top text-on-surface/70">{customer.email ?? '-'}</td>
                      <td className="px-6 py-4 align-top">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(customer.status)}`}>
                          {getStatusLabel(customer.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 align-top text-right">
                        <div className="inline-flex items-center gap-2" data-menuid={customer.id}>
                          <ActionMenu actions={actionsForRow(customer)} data={customer} />
                        </div>
                      </td>
                    </tr>
                      );
                    })()
                  ))}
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

      <Modal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditCustomerId(null);
        }}
        title={formMode === 'create' ? 'Tạo khách hàng' : 'Chỉnh sửa khách hàng'}
        size="xl"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsFormOpen(false);
                setEditCustomerId(null);
              }}
            >
              Hủy
            </Button>
            <Button type="button" variant="primary" onClick={handleSubmit}>{formMode === 'create' ? 'Tạo mới' : 'Lưu thay đổi'}</Button>
          </div>
        }
      >
        <div className="space-y-4">
          {formMode === 'edit' && isLoadingEditCustomer ? (
            <div className="text-sm text-on-surface/60">Đang tải chi tiết khách hàng...</div>
          ) : null}

          {selectedCustomer && formMode === 'edit' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <input readOnly value={selectedCustomer.code ?? selectedCustomer.customerCode ?? ''} className="w-full px-3 py-2 border rounded-md bg-gray-50" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ tên</label>
            <input value={formData.fullName} onChange={(e) => updateField('fullName', e.target.value)} className="w-full px-3 py-2 border rounded-md" />
            {formErrors.fullName && <div className="text-sm text-red-600">{formErrors.fullName}</div>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
              <input value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} className="w-full px-3 py-2 border rounded-md" />
              {formErrors.phone && <div className="text-sm text-red-600">{formErrors.phone}</div>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input value={formData.email} onChange={(e) => updateField('email', e.target.value)} className="w-full px-3 py-2 border rounded-md" />
              {formErrors.email && <div className="text-sm text-red-600">{formErrors.email}</div>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
              <select value={formData.genderCode} onChange={(e) => updateField('genderCode', e.target.value)} className="w-full px-3 py-2 border rounded-md">
                <option value="">-- Chọn --</option>
                <option value="MALE">Nam</option>
                <option value="FEMALE">Nữ</option>
                <option value="OTHER">Khác</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày sinh</label>
            <input type="date" value={formData.dob} onChange={(e) => updateField('dob', e.target.value)} className="w-44 px-3 py-2 border rounded-md" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">Địa chỉ</h4>
              <Button type="button" variant="ghost" onClick={addAddress}>Thêm địa chỉ</Button>
            </div>

            {formData.addresses.length === 0 ? (
              <div className="text-sm text-gray-500">Chưa có địa chỉ</div>
            ) : (
              <div className="space-y-3">
                {formData.addresses.map((address: any) => (
                  <div key={address.id} className="p-3 border rounded-md">
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm text-gray-700">Người nhận</label>
                        <input value={address.recipientName} onChange={(e) => updateAddress(address.id, 'recipientName', e.target.value)} className="w-full px-2 py-1 border rounded-md" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-700">SĐT</label>
                        <input value={address.phone} onChange={(e) => updateAddress(address.id, 'phone', e.target.value)} className="w-full px-2 py-1 border rounded-md" />
                      </div>
                      <div className="flex items-end justify-end">
                        <Button type="button" variant="ghost" onClick={() => removeAddress(address.id)}>Xóa</Button>
                      </div>
                    </div>
                    <div className="mt-2">
                      <label className="block text-sm text-gray-700">Địa chỉ</label>
                      <input value={address.addressLine} onChange={(e) => updateAddress(address.id, 'addressLine', e.target.value)} className="w-full px-2 py-1 border rounded-md" />
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-2">
                      <input value={address.ward} onChange={(e) => updateAddress(address.id, 'ward', e.target.value)} placeholder="Phường/Xã" className="px-2 py-1 border rounded-md" />
                      <input value={address.district} onChange={(e) => updateAddress(address.id, 'district', e.target.value)} placeholder="Quận/Huyện" className="px-2 py-1 border rounded-md" />
                      <input value={address.province} onChange={(e) => updateAddress(address.id, 'province', e.target.value)} placeholder="Tỉnh/Thành phố" className="px-2 py-1 border rounded-md" />
                    </div>
                    <div className="mt-2">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="radio"
                          name="defaultAddress"
                          checked={address.isDefault}
                          onChange={() => setDefaultAddress(address.id)}
                        />
                        <span className="text-sm">Mặc định</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Xóa khách hàng"
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low transition-colors"
              onClick={() => setShowDeleteModal(false)}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-6 py-2 text-sm font-bold text-white rounded-lg bg-error-brand shadow-lg shadow-error-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={deleteMutation.isPending}
              onClick={handleDeleteCustomer}
              type="button"
            >
              {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa khách hàng'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70 py-2">
          Bạn có chắc muốn xóa khách hàng <span className="font-bold text-on-surface">{selectedCustomer?.fullName}</span>?
          Khách hàng này sẽ được chuyển vào thùng rác.
        </p>
      </Modal>

      <Modal
        isOpen={showAddressesModal}
        onClose={() => setShowAddressesModal(false)}
        title={`Danh sách nhận hàng${addressCustomer?.fullName ? ` - ${addressCustomer.fullName}` : ''}`}
        size="xl"
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setShowAddressesModal(false)}>
              Đóng
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {isLoadingAddresses ? (
            <div className="p-6 text-center text-on-surface/60">Đang tải danh sách địa chỉ...</div>
          ) : (addressCustomerDetail?.addresses?.length ?? 0) === 0 ? (
            <EmptyState
              title="Chưa có địa chỉ nhận hàng"
              description="Khách hàng này chưa khai báo địa chỉ nhận hàng nào."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addressCustomerDetail?.addresses?.map((address: any) => (
                <div key={address.id} className="rounded-2xl border border-outline-variant/10 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-on-surface">
                      <MapPin className="w-4 h-4 text-primary-brand" />
                      Địa chỉ nhận hàng
                    </div>
                    {address.isDefault ? (
                      <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-primary-brand/10 text-primary-brand">
                        Mặc định
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2 text-sm text-on-surface/80">
                    <div className="flex items-start gap-2">
                      <UserIcon className="w-4 h-4 mt-0.5 text-on-surface/50" />
                      <span>{address.recipientName || 'Chưa có người nhận'}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="w-4 h-4 mt-0.5 text-on-surface/50" />
                      <span>{address.phone || 'Chưa có số điện thoại'}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 text-on-surface/50" />
                      <div>
                        <div>{address.addressLine || 'Chưa có địa chỉ chi tiết'}</div>
                        <div className="text-xs text-on-surface/50 mt-1">
                          {[address.ward, address.district, address.province].filter(Boolean).join(', ') || 'Chưa có thông tin khu vực'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
      </div>
    </>
  );
};

export default CustomerListPage;