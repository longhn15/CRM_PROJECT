import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import Modal from '../../../components/common/Modal';
import ConfirmModal from '../../../components/common/ConfirmModal';
import SupplierDetailModal from '../components/SupplierDetailModal';
import SupplierForm from '../components/SupplierForm';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu from '../../../components/common/ActionMenu';
import { Edit, Trash2, RotateCcw, Eye, MapPin, Phone, Mail, Globe, Landmark, Plus, Info, Award, DollarSign } from 'lucide-react';
import { procurementApi } from '../../../services/procurementApi';
import { Supplier, SupplierStatus } from '../../../types/procurement';
import { formatDate } from '../../../utils/format';

// Zod Schema for validation
const supplierSchema = z.object({
  code: z
    .string()
    .min(1, 'Mã nhà cung cấp không được để trống')
    .max(50, 'Mã không được vượt quá 50 ký tự')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Mã chỉ được chứa chữ cái, số, dấu gạch ngang và gạch dưới'),
  name: z
    .string()
    .min(1, 'Tên nhà cung cấp không được để trống')
    .max(255, 'Tên không được vượt quá 255 ký tự'),
  supplierGroupId: z
    .string()
    .max(36, 'Mã nhóm không được vượt quá 36 ký tự')
    .optional()
    .or(z.literal('')),
  taxCode: z
    .string()
    .max(50, 'Mã số thuế không được vượt quá 50 ký tự')
    .optional()
    .or(z.literal('')),
  contactName: z
    .string()
    .max(255, 'Tên người liên hệ không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  phone: z
    .string()
    .max(50, 'Số điện thoại không được vượt quá 50 ký tự')
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => {
        if (!val) return true;
        return /^(0|\+84|84)[35789]\d{8}$/.test(val);
      },
      {
        message: 'Số điện thoại không đúng định dạng Việt Nam (e.g. 0901234567)',
      }
    ),
  email: z
    .string()
    .max(255, 'Email không được vượt quá 255 ký tự')
    .email('Email không đúng định dạng')
    .optional()
    .or(z.literal('')),
  website: z
    .string()
    .max(255, 'Website không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  addressLine: z
    .string()
    .max(255, 'Địa chỉ không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  ward: z
    .string()
    .max(255, 'Phường xã không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  district: z
    .string()
    .max(255, 'Quận huyện không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  province: z
    .string()
    .max(255, 'Tỉnh thành không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  bankName: z
    .string()
    .max(255, 'Tên ngân hàng không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  bankAccountNo: z
    .string()
    .max(50, 'Số tài khoản ngân hàng không được vượt quá 50 ký tự')
    .optional()
    .or(z.literal('')),
  bankAccountName: z
    .string()
    .max(255, 'Tên chủ tài khoản không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  currencyCode: z.enum(['VND', 'USD'] as const),
  status: z.enum(['ACTIVE', 'INACTIVE', 'BLACKLISTED'] as const, {
    message: 'Vui lòng chọn trạng thái',
  }),
  note: z.string().optional().or(z.literal('')),
});

type FormValues = z.infer<typeof supplierSchema>;

export default function SupplierManagementPage() {
  type FormMode = 'create' | 'edit';

  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [provinceFilter, setProvinceFilter] = useState<string>(searchParams.get('province') || '');
  const [districtFilter, setDistrictFilter] = useState<string>(searchParams.get('district') || '');
  const [wardFilter, setWardFilter] = useState<string>(searchParams.get('ward') || '');

  // Local State for Suppliers paginated
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      code: '',
      name: '',
      supplierGroupId: '',
      taxCode: '',
      contactName: '',
      phone: '',
      email: '',
      website: '',
      addressLine: '',
      ward: '',
      district: '',
      province: '',
      bankName: '',
      bankAccountNo: '',
      bankAccountName: '',
      currencyCode: 'VND',
      status: 'ACTIVE',
      note: '',
    },
  });

  // Fetch search paginated suppliers
  useEffect(() => {
    const fetchSuppliers = async () => {
      setIsLoading(true);
      try {
        const data = await procurementApi.searchSuppliers({
          page,
          size,
          keyword: appliedSearchTerm || undefined,
          status: statusFilter || undefined,
          province: provinceFilter || undefined,
          district: districtFilter || undefined,
          ward: wardFilter || undefined,
          includeDeleted: showDeleted,
        });
        setSuppliers(data.content ?? []);
        setTotalPages(data.totalPages ?? 0);
        setTotalElements(data.totalElements ?? 0);
      } catch (error) {
        toast.error('Không thể tải danh sách nhà cung cấp');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuppliers();
  }, [page, size, appliedSearchTerm, statusFilter, provinceFilter, districtFilter, wardFilter, showDeleted, refreshTrigger]);

  // Debounced search input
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

  // Sync parameters to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (statusFilter && !showDeleted) params.status = statusFilter;
    if (provinceFilter) params.province = provinceFilter;
    if (districtFilter) params.district = districtFilter;
    if (wardFilter) params.ward = wardFilter;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, provinceFilter, districtFilter, wardFilter, showDeleted, setSearchParams]);

  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setPage(1);
  };

  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedSupplier(null);
    reset({
      code: '',
      name: '',
      supplierGroupId: '',
      taxCode: '',
      contactName: '',
      phone: '',
      email: '',
      website: '',
      addressLine: '',
      ward: '',
      district: '',
      province: '',
      bankName: '',
      bankAccountNo: '',
      bankAccountName: '',
      currencyCode: 'VND',
      status: 'ACTIVE',
      note: '',
    });
    setIsFormOpen(true);
  };

  const handleOpenView = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsViewModalOpen(true);
  };

  const handleOpenEdit = (supplier: Supplier) => {
    setFormMode('edit');
    setSelectedSupplier(supplier);
    reset({
      code: supplier.code,
      name: supplier.name,
      supplierGroupId: supplier.supplierGroupId || '',
      taxCode: supplier.taxCode || '',
      contactName: supplier.contactName || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      website: supplier.website || '',
      addressLine: supplier.addressLine || '',
      ward: supplier.ward || '',
      district: supplier.district || '',
      province: supplier.province || '',
      bankName: supplier.bankName || '',
      bankAccountNo: supplier.bankAccountNo || '',
      bankAccountName: supplier.bankAccountName || '',
      currencyCode: (supplier.currencyCode as any) || 'VND',
      status: supplier.status,
      note: supplier.note || '',
    });
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedSupplier(null);
  };

  const handleOpenDelete = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowRestoreModal(true);
  };

  const mapBackendErrorsToForm = (error: any): Record<string, string> => {
    const backendErrors =
      (error?.response?.data?.errors as Record<string, string> | undefined) ||
      (error?.response?.data?.data?.errors as Record<string, string> | undefined);
    if (!backendErrors) return {};

    const mapped: Record<string, string> = {};
    const knownFormKeys = new Set([
      'code',
      'name',
      'supplierGroupId',
      'taxCode',
      'contactName',
      'phone',
      'email',
      'website',
      'addressLine',
      'ward',
      'district',
      'province',
      'bankName',
      'bankAccountNo',
      'bankAccountName',
      'currencyCode',
      'status',
      'note',
    ]);

    Object.entries(backendErrors).forEach(([key, value]) => {
      if (knownFormKeys.has(key)) {
        mapped[key] = value;
      }
    });

    return mapped;
  };

  const handleFormSubmit = async (data: FormValues) => {
    try {
      if (formMode === 'create') {
        await procurementApi.createSupplier({
          code: data.code,
          name: data.name,
          supplierGroupId: data.supplierGroupId || undefined,
          taxCode: data.taxCode || undefined,
          contactName: data.contactName || undefined,
          phone: data.phone || undefined,
          email: data.email || undefined,
          website: data.website || undefined,
          addressLine: data.addressLine || undefined,
          ward: data.ward || undefined,
          district: data.district || undefined,
          province: data.province || undefined,
          bankName: data.bankName || undefined,
          bankAccountNo: data.bankAccountNo || undefined,
          bankAccountName: data.bankAccountName || undefined,
          currencyCode: data.currencyCode,
          status: data.status,
          note: data.note || undefined,
        });
        toast.success('Tạo nhà cung cấp thành công');
      } else {
        await procurementApi.updateSupplier(selectedSupplier!.id, {
          name: data.name,
          supplierGroupId: data.supplierGroupId || undefined,
          taxCode: data.taxCode || undefined,
          contactName: data.contactName || undefined,
          phone: data.phone || undefined,
          email: data.email || undefined,
          website: data.website || undefined,
          addressLine: data.addressLine || undefined,
          ward: data.ward || undefined,
          district: data.district || undefined,
          province: data.province || undefined,
          bankName: data.bankName || undefined,
          bankAccountNo: data.bankAccountNo || undefined,
          bankAccountName: data.bankAccountName || undefined,
          currencyCode: data.currencyCode,
          status: data.status,
          note: data.note || undefined,
        });
        toast.success('Cập nhật nhà cung cấp thành công');
      }
      handleCloseForm();
      setRefreshTrigger(prev => prev + 1);
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        Object.entries(backendErrors).forEach(([key, value]) => {
          setError(key as any, { type: 'manual', message: value });
        });
      } else {
        const msg = error?.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại';
        toast.error(msg);
      }
    }
  };

  const handleDeleteSupplier = async () => {
    if (!selectedSupplier) return;
    try {
      await procurementApi.deleteSupplier(selectedSupplier.id);
      toast.success('Xóa nhà cung cấp thành công');
      setShowDeleteModal(false);
      setRefreshTrigger(prev => prev + 1);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xóa thất bại');
    }
  };

  const handleRestoreSupplier = async () => {
    if (!selectedSupplier) return;
    try {
      await procurementApi.restoreSupplier(selectedSupplier.id);
      toast.success('Khôi phục nhà cung cấp thành công');
      setShowRestoreModal(false);
      setRefreshTrigger(prev => prev + 1);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Khôi phục thất bại');
    }
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setProvinceFilter('');
    setDistrictFilter('');
    setWardFilter('');
    setShowDeleted(false);
    setPage(1);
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
        return 'bg-tertiary-container/10 text-tertiary-container';
      case 'INACTIVE':
        return 'bg-on-surface/5 text-on-surface/40';
      case 'BLACKLISTED':
        return 'bg-error-brand/10 text-error-brand';
      default:
        return 'bg-on-surface/5 text-on-surface/40';
    }
  };

  const cleanDeletedPrefix = (val?: string) => {
    if (!val) return '';
    if (val.startsWith('__deleted__')) {
      return val.replace(/^__deleted__\d+__/, '');
    }
    return val;
  };

  const formatAuditUser = (val?: string) => {
    if (!val) return 'SYSTEM';
    if (val.toLowerCase() === 'system') return 'SYSTEM';
    if (val.length > 8) {
      return `USR-${val.slice(0, 8).toUpperCase()}`;
    }
    return val;
  };

  return (
    <>
      <div>
        <IamBreadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }]} currentLabel="Supplier Management" />

        <div className="space-y-6">
          {/* Header Section */}
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">Nhà cung cấp</h1>
              <p className="mt-1 text-sm text-on-surface/60 font-body">
                Quản lý hồ sơ nhà cung cấp, thông tin tài chính và trạng thái hoạt động trong hệ thống.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-start sm:justify-end">
              <button
                onClick={() => {
                  const nextShowDeleted = !showDeleted;
                  setShowDeleted(nextShowDeleted);
                  setStatusFilter('');
                  setPage(1);
                }}
                className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-2 ${showDeleted
                  ? 'bg-error-brand/10 border-error-brand/20 text-error-brand hover:bg-error-brand/20'
                  : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                  }`}
                title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
              >
                <span className="material-symbols-outlined">delete</span>
                {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
              </button>
              <button
                className="flex items-center justify-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 whitespace-nowrap"
                onClick={handleOpenCreate}
                type="button"
              >
                <span className="material-symbols-outlined whitespace-nowrap">add</span>
                Tạo nhà cung cấp
              </button>
            </div>
          </div>

          {/* Search & Dynamic Filters Container */}
          <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
            {/* Row 1: Primary Search Input & Reset Button */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm nhà cung cấp theo tên, mã số, người liên hệ..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                />
              </div>
              <button
                onClick={handleReset}
                className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
                title="Làm mới bộ lọc"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
                  restart_alt
                </span>
                <span>Làm mới bộ lọc</span>
              </button>
            </div>

            {/* Divider */}
            <div className="h-px bg-outline-variant/5 w-full" />

            {/* Row 2: Location Code Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Province Code */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">map</span>
                </div>
                <input
                  type="text"
                  placeholder="Tỉnh/Thành phố..."
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold text-on-surface/70 placeholder:text-on-surface/30"
                  value={provinceFilter}
                  onChange={(e) => {
                    setProvinceFilter(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* District Code */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">distance</span>
                </div>
                <input
                  type="text"
                  placeholder="Quận/Huyện..."
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold text-on-surface/70 placeholder:text-on-surface/30"
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* Ward Code */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">home_pin</span>
                </div>
                <input
                  type="text"
                  placeholder="Phường/Xã..."
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold text-on-surface/70 placeholder:text-on-surface/30"
                  value={wardFilter}
                  onChange={(e) => {
                    setWardFilter(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* Status Filter */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">filter_list</span>
                </div>
                <select
                  className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted
                    ? 'text-on-surface/20 pointer-events-none'
                    : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'
                    }`}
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
                  <option value="BLACKLISTED">Danh sách đen</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
            {isLoading ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : suppliers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-brand text-[32px]">local_shipping</span>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-on-surface">Không tìm thấy nhà cung cấp nào</p>
                  <p className="text-sm text-on-surface/50">Thử thay đổi bộ lọc hoặc tạo nhà cung cấp mới.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto pb-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low/50">
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Nhà cung cấp
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Mã số thuế
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Người liên hệ
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Liên hệ
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Tài chính
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Trạng thái
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Hành động
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                      {suppliers.map((supplier) => {
                        return (
                          <tr key={supplier.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-primary-brand/10 flex items-center justify-center text-primary-brand flex-shrink-0 aspect-square">
                                  <span className="material-symbols-outlined text-[20px]">local_shipping</span>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-bold text-on-surface whitespace-nowrap truncate max-w-[220px]" title={supplier.name}>
                                    {cleanDeletedPrefix(supplier.name)}
                                  </div>
                                  <div className="text-[10px] text-on-surface/40 font-medium font-mono whitespace-nowrap">
                                    {cleanDeletedPrefix(supplier.code)}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-on-surface/75 whitespace-nowrap">
                              {supplier.taxCode || <span className="text-on-surface/30 italic">Chưa nhập</span>}
                            </td>
                            <td className="px-6 py-4 text-sm text-on-surface/70 whitespace-nowrap">
                              {supplier.contactName || <span className="text-on-surface/30 italic">Chưa nhập</span>}
                            </td>
                            <td className="px-6 py-4 text-xs space-y-1 whitespace-nowrap">
                              {supplier.phone && (
                                <div className="flex items-center gap-1 text-on-surface/70">
                                  <Phone className="w-3 h-3 text-on-surface/30" />
                                  <span>{cleanDeletedPrefix(supplier.phone)}</span>
                                </div>
                              )}
                              {supplier.email && (
                                <div className="flex items-center gap-1 text-on-surface/70">
                                  <Mail className="w-3 h-3 text-on-surface/30" />
                                  <span>{cleanDeletedPrefix(supplier.email)}</span>
                                </div>
                              )}
                              {!supplier.phone && !supplier.email && <span className="text-on-surface/30 italic">Chưa liên kết</span>}
                            </td>
                            <td className="px-6 py-4 text-xs whitespace-nowrap">
                              {supplier.bankName ? (
                                <div className="space-y-0.5">
                                  <div className="font-semibold text-on-surface/70">{supplier.bankName}</div>
                                  <div className="font-mono text-on-surface/50 text-[10px]">{supplier.bankAccountNo}</div>
                                </div>
                              ) : (
                                <span className="text-on-surface/30 italic">Chưa liên kết</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(
                                  supplier.status
                                )}`}
                              >
                                {getStatusLabel(supplier.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <ActionMenu
                                data={supplier}
                                actions={(() => {
                                  if (supplier.deletedAt) {
                                    return [
                                      {
                                        label: 'Khôi phục',
                                        icon: <RotateCcw className="w-4 h-4" />,
                                        onClick: (s) => handleOpenRestore(s),
                                        color: 'success',
                                      },
                                    ];
                                  }

                                  return [
                                    {
                                      label: 'Xem chi tiết',
                                      icon: <Eye className="w-4 h-4" />,
                                      onClick: (s) => handleOpenView(s),
                                      color: 'default',
                                    },
                                    {
                                      label: 'Chỉnh sửa',
                                      icon: <Edit className="w-4 h-4" />,
                                      onClick: (s) => handleOpenEdit(s),
                                      color: 'info',
                                    },
                                    {
                                      label: 'Xóa nhà cung cấp',
                                      icon: <Trash2 className="w-4 h-4" />,
                                      onClick: (s) => handleOpenDelete(s),
                                      color: 'error',
                                    },
                                  ];
                                })()}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t bg-surface-container-low/10 border-outline-variant/10">
                  <Pagination
                    currentPage={page}
                    pageSize={size}
                    totalPage={totalPages}
                    totalElements={totalElements}
                    handlePagination={setPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* View Details Drawer/Modal */}
      <SupplierDetailModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        supplier={selectedSupplier}
      />

      {/* Form Dialog for Create/Edit */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={formMode === 'create' ? 'Thêm mới nhà cung cấp' : 'Cập nhật nhà cung cấp'}
        size="4xl"
        footer={
          <div className="flex justify-end gap-3 w-full">
            <button
              onClick={handleCloseForm}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
              type="button"
              disabled={isSubmitting}
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleSubmit(handleFormSubmit)}
              className="px-6 py-2.5 text-sm font-bold text-white bg-primary-brand hover:opacity-90 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              type="button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <span>Lưu thông tin</span>
              )}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <SupplierForm
            register={register}
            errors={errors}
            formMode={formMode}
            selectedSupplier={selectedSupplier}
          />
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteSupplier}
        title="Xác nhận xóa nhà cung cấp"
        description="Bạn có chắc chắn muốn xóa nhà cung cấp này? Hồ sơ sẽ được chuyển vào Thùng rác. Tất cả liên hệ và mã số thuế sẽ được tạm hoãn để không gây xung đột."
        confirmLabel="Đồng ý xóa"
        variant="danger"
      />

      {/* Restore confirmation modal */}
      <ConfirmModal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        onConfirm={handleRestoreSupplier}
        title="Xác nhận khôi phục nhà cung cấp"
        description="Khôi phục hồ sơ nhà cung cấp này? Nhà cung cấp sẽ được đưa trở lại danh sách hoạt động bình thường."
        confirmLabel="Khôi phục"
        variant="success"
      />
    </>
  );
}
