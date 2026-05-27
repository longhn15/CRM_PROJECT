import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import Modal from '../../../components/common/Modal';
import StoreForm from '../components/StoreForm';
import StoreDetailModal from '../components/StoreDetailModal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';
import { Edit, Trash2, RotateCcw, Eye, Store as StoreIcon, MapPin, Phone, Mail, Clock, Calendar, Plus, Info, Users, Package } from 'lucide-react';
import {
  useStoreSearch,
  useCreateStore,
  useUpdateStore,
  useDeleteStore,
  useRestoreStore,
} from '../../../hooks/useStore';
import { Store as StoreInterface, StoreType as StoreKind, StoreStatus } from '../../../types/store';
import { formatDate, formatTimeToHHMM } from '../../../utils/format';

// Zod Schema for validation
const storeSchema = z.object({
  code: z
    .string()
    .min(1, 'Mã cửa hàng không được để trống')
    .max(50, 'Mã không được vượt quá 50 ký tự')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Mã chỉ được chứa chữ cái, số, dấu gạch ngang và gạch dưới'),
  name: z
    .string()
    .min(1, 'Tên cửa hàng không được để trống')
    .max(255, 'Tên không được vượt quá 255 ký tự'),
  type: z.enum(['MAIN_STORE', 'BRANCH'] as const, {
    message: 'Vui lòng chọn loại cửa hàng',
  }),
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
  addressLine: z
    .string()
    .max(255, 'Địa chỉ không được vượt quá 255 ký tự')
    .optional()
    .or(z.literal('')),
  ward: z
    .string()
    .max(100, 'Phường/Xã không được vượt quá 100 ký tự')
    .optional()
    .or(z.literal('')),
  district: z
    .string()
    .max(100, 'Quận/Huyện không được vượt quá 100 ký tự')
    .optional()
    .or(z.literal('')),
  province: z
    .string()
    .max(100, 'Tỉnh/Thành phố không được vượt quá 100 ký tự')
    .optional()
    .or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE', 'MAINTENANCE', 'CLOSED'] as const, {
    message: 'Vui lòng chọn trạng thái',
  }),
  openedAt: z.string().min(1, 'Giờ mở cửa không được để trống'),
  closedAt: z.string().min(1, 'Giờ đóng cửa không được để trống'),
})
  .refine(
    (data) => {
      if (!data.openedAt || !data.closedAt) return true;
      const [openH, openM] = data.openedAt.split(':').map(Number);
      const [closeH, closeM] = data.closedAt.split(':').map(Number);
      const openMinutes = openH * 60 + openM;
      const closeMinutes = closeH * 60 + closeM;
      return closeMinutes > openMinutes;
    },
    {
      message: 'Giờ đóng cửa phải sau giờ mở cửa',
      path: ['closedAt'],
    }
  );

type FormValues = z.infer<typeof storeSchema>;

export default function StoreManagementPage() {
  type FormMode = 'create' | 'edit';

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [typeFilter, setTypeFilter] = useState<string>(searchParams.get('type') || '');
  const [provinceFilter, setProvinceFilter] = useState<string>(searchParams.get('province') || '');
  const [districtFilter, setDistrictFilter] = useState<string>(searchParams.get('district') || '');
  const [wardFilter, setWardFilter] = useState<string>(searchParams.get('ward') || '');

  // Fetch search paginated stores
  const { data: storesData, isLoading, isFetching } = useStoreSearch({
    page,
    size,
    keyword: appliedSearchTerm,
    type: typeFilter || undefined,
    status: statusFilter || undefined,
    province: provinceFilter || undefined,
    district: districtFilter || undefined,
    ward: wardFilter || undefined,
    includeDeleted: showDeleted,
  });



  const createStoreMutation = useCreateStore();
  const updateStoreMutation = useUpdateStore();
  const deleteStoreMutation = useDeleteStore();
  const restoreStoreMutation = useRestoreStore();

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState<StoreInterface | null>(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      code: '',
      name: '',
      type: 'BRANCH',
      phone: '',
      email: '',
      addressLine: '',
      ward: '',
      district: '',
      province: '',
      status: 'ACTIVE',
      openedAt: '08:00',
      closedAt: '22:00',
    },
  });

  const stores = storesData?.content ?? [];
  const totalPages = storesData?.totalPages ?? 0;
  const totalFilteredStores = storesData?.totalElements ?? 0;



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

  // Sync to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (typeFilter) params.type = typeFilter;
    if (statusFilter && !showDeleted) params.status = statusFilter;
    if (provinceFilter) params.province = provinceFilter;
    if (districtFilter) params.district = districtFilter;
    if (wardFilter) params.ward = wardFilter;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, typeFilter, statusFilter, provinceFilter, districtFilter, wardFilter, showDeleted, setSearchParams]);

  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setPage(1);
  };

  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedStore(null);
    reset({
      code: '',
      name: '',
      type: 'BRANCH',
      phone: '',
      email: '',
      addressLine: '',
      ward: '',
      district: '',
      province: '',
      status: 'ACTIVE',
      openedAt: '08:00',
      closedAt: '22:00',
    });
    setIsFormOpen(true);
  };

  const handleOpenView = (store: StoreInterface) => {
    setSelectedStore(store);
    setIsViewModalOpen(true);
  };

  const handleOpenEdit = (store: StoreInterface) => {
    setFormMode('edit');
    setSelectedStore(store);
    reset({
      code: store.code,
      name: store.name,
      type: store.type,
      phone: store.phone || '',
      email: store.email || '',
      addressLine: store.addressLine || '',
      ward: store.ward || '',
      district: store.district || '',
      province: store.province || '',
      status: store.status as any,
      openedAt: formatTimeToHHMM(store.openedAt),
      closedAt: formatTimeToHHMM(store.closedAt),
    });
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedStore(null);
  };

  const handleOpenDelete = (store: StoreInterface) => {
    setSelectedStore(store);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (store: StoreInterface) => {
    setSelectedStore(store);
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
      'type',
      'phone',
      'email',
      'addressLine',
      'ward',
      'district',
      'province',
      'status',
      'openedAt',
      'closedAt',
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
        await createStoreMutation.mutateAsync(data);
      } else {
        await updateStoreMutation.mutateAsync({
          storeId: selectedStore!.id,
          data: {
            name: data.name,
            type: data.type,
            phone: data.phone || undefined,
            email: data.email || undefined,
            addressLine: data.addressLine || undefined,
            ward: data.ward || undefined,
            district: data.district || undefined,
            province: data.province || undefined,
            status: data.status,
            openedAt: data.openedAt,
            closedAt: data.closedAt,
          },
        });
      }
      handleCloseForm();
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        Object.entries(backendErrors).forEach(([key, value]) => {
          setError(key as any, { type: 'manual', message: value });
        });
      }
    }
  };

  const handleDeleteStore = async () => {
    if (!selectedStore) return;
    try {
      await deleteStoreMutation.mutateAsync(selectedStore.id);
      setShowDeleteModal(false);
    } catch (e) { }
  };

  const handleRestoreStore = async () => {
    if (!selectedStore) return;
    try {
      await restoreStoreMutation.mutateAsync(selectedStore.id);
      setShowRestoreModal(false);
    } catch (e) { }
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setTypeFilter('');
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
        return 'bg-tertiary-container/10 text-tertiary-container';
      case 'INACTIVE':
        return 'bg-on-surface/5 text-on-surface/40';
      case 'MAINTENANCE':
        return 'bg-secondary-brand/10 text-secondary-brand';
      case 'CLOSED':
        return 'bg-error-brand/10 text-error-brand';
      case 'DELETED':
        return 'bg-error-brand/10 text-error-brand';
      default:
        return 'bg-on-surface/5 text-on-surface/40';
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
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none whitespace-nowrap ${
          isSystem
            ? 'bg-slate-100 text-slate-500 border border-slate-200/50'
            : 'bg-indigo-50/80 text-indigo-600 border border-indigo-100/50'
        }`}
      >
        <span className={`w-1 h-1 rounded-full ${isSystem ? 'bg-slate-400' : 'bg-indigo-400'}`}></span>
        {display}
      </span>
    );
  };

  return (
    <>
      <div>
        <IamBreadcrumbs items={[{ label: 'System', to: '/dashboard' }]} currentLabel="Store Management" />

        <div className="space-y-6">
          {/* Header Section */}
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">Cửa hàng & Chi nhánh</h1>
              <p className="mt-1 text-sm text-on-surface/60 font-body">
                Quản lý danh sách các địa điểm bán lẻ, thời gian mở/đóng cửa và thông tin liên hệ.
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
                Tạo cửa hàng
              </button>
            </div>
          </div>

          {/* Search & Dynamic Filters Container */}
          <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
            {/* Row 1: Primary Search Input & Reset Button */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm cửa hàng theo tên, mã..."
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

            {/* Row 2: Geographic Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Province Filter */}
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

              {/* District Filter */}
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

              {/* Ward Filter */}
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
            </div>

            {/* Divider */}
            <div className="h-px bg-outline-variant/5 w-full" />

            {/* Row 3: Categorization & Status Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Type Filter */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">category</span>
                </div>
                <select
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60"
                  onChange={(e) => {
                    setTypeFilter(e.target.value);
                    setPage(1);
                  }}
                  value={typeFilter}
                >
                  <option value="">Tất cả loại hình</option>
                  <option value="MAIN_STORE">Cửa hàng chính</option>
                  <option value="BRANCH">Chi nhánh</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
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
                  <option value="MAINTENANCE">Bảo trì</option>
                  <option value="CLOSED">Đóng cửa</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Paginated Data Table */}
          <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
            {isFetching && (
              <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                <span>Đang tải dữ liệu...</span>
              </div>
            )}

            {isLoading && !storesData ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : stores.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-brand text-[32px]">storefront</span>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-on-surface">Không tìm thấy cửa hàng nào</p>
                  <p className="text-sm text-on-surface/50">Thử thay đổi bộ lọc hoặc tạo cửa hàng mới.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto pb-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low/50">
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Cửa hàng
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Phân loại
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Giờ hoạt động
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Liên hệ
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam whitespace-nowrap">
                          Khu vực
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
                      {stores.map((store: StoreInterface) => {
                        return (
                          <tr key={store.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-primary-brand/10 flex items-center justify-center text-primary-brand flex-shrink-0 aspect-square">
                                  <StoreIcon className="w-5 h-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-bold text-on-surface whitespace-nowrap truncate max-w-[220px]" title={store.name}>{store.name}</div>
                                  <div className="text-[10px] text-on-surface/40 font-medium font-mono whitespace-nowrap">{store.code}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-on-surface/75 whitespace-nowrap">
                              {getTypeLabel(store.type)}
                            </td>
                            <td className="px-6 py-4 text-sm text-on-surface/70 whitespace-nowrap">
                              <div className="flex items-center gap-1.5 font-medium">
                                <Clock className="w-3.5 h-3.5 text-on-surface/30" />
                                <span>
                                  {formatTimeToHHMM(store.openedAt)} - {formatTimeToHHMM(store.closedAt)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs space-y-1 whitespace-nowrap">
                              {store.phone && (
                                <div className="flex items-center gap-1 text-on-surface/70">
                                  <Phone className="w-3 h-3 text-on-surface/30" />
                                  <span>{store.phone}</span>
                                </div>
                              )}
                              {store.email && (
                                <div className="flex items-center gap-1 text-on-surface/70">
                                  <Mail className="w-3 h-3 text-on-surface/30" />
                                  <span>{store.email}</span>
                                </div>
                              )}
                              {!store.phone && !store.email && <span className="text-on-surface/30 italic">Chưa cấu hình</span>}
                            </td>
                            <td className="px-6 py-4 text-sm text-on-surface/60 max-w-[200px] truncate whitespace-nowrap">
                              {[store.ward, store.district, store.province].filter(Boolean).join(', ') || '—'}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(
                                  store.status
                                )}`}
                              >
                                {getStatusLabel(store.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <ActionMenu
                                data={store}
                                actions={(() => {
                                  if (store.status === 'DELETED') {
                                    return [
                                      {
                                        label: 'Khôi phục cửa hàng',
                                        icon: <RotateCcw className="w-4 h-4" />,
                                        onClick: (s) => handleOpenRestore(s),
                                        color: 'success',
                                      },
                                    ];
                                  }

                                  const actions: MenuAction[] = [
                                    {
                                      label: 'Xem chi tiết',
                                      icon: <Eye className="w-4 h-4" />,
                                      onClick: (s) => handleOpenView(s),
                                      color: 'default',
                                    },
                                    {
                                      label: 'Quản lý nhân viên',
                                      icon: <Users className="w-4 h-4" />,
                                      onClick: (s) => navigate(`/stores/${s.id}/staff`),
                                      color: 'default',
                                    },
                                    {
                                      label: 'Quản lý sản phẩm',
                                      icon: <Package className="w-4 h-4" />,
                                      onClick: (s) => navigate(`/stores/${s.id}/products`),
                                      color: 'default',
                                    },
                                    {
                                      label: 'Chỉnh sửa cửa hàng',
                                      icon: <Edit className="w-4 h-4" />,
                                      onClick: (s) => handleOpenEdit(s),
                                      color: 'info',
                                    },
                                    {
                                      label: 'Xóa cửa hàng',
                                      icon: <Trash2 className="w-4 h-4" />,
                                      onClick: (s) => handleOpenDelete(s),
                                      color: 'error',
                                    },
                                  ];

                                  return actions;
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
                    totalElements={totalFilteredStores}
                    handlePagination={setPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* View Details Modal */}
      <StoreDetailModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        store={selectedStore}
      />

      {/* Shared Create/Edit Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={formMode === 'create' ? 'Tạo cửa hàng mới' : 'Chỉnh sửa thông tin cửa hàng'}
        size="5xl"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/50 hover:text-error-brand hover:bg-error-brand/5 transition-all"
              onClick={handleCloseForm}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={createStoreMutation.isPending || updateStoreMutation.isPending}
              onClick={handleSubmit(handleFormSubmit)}
              type="button"
            >
              {formMode === 'create'
                ? createStoreMutation.isPending
                  ? 'Đang tạo...'
                  : 'Tạo cửa hàng'
                : updateStoreMutation.isPending
                  ? 'Đang cập nhật...'
                  : 'Cập nhật'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          <StoreForm
            register={register}
            errors={errors}
            formMode={formMode}
            selectedStore={selectedStore}
          />
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Xóa cửa hàng"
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
              disabled={deleteStoreMutation.isPending}
              onClick={handleDeleteStore}
              type="button"
            >
              {deleteStoreMutation.isPending ? 'Đang xóa...' : 'Xóa cửa hàng'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70 py-2">
          Bạn có chắc chắn muốn xóa cửa hàng{' '}
          <span className="font-bold text-on-surface">
            {selectedStore?.name}
          </span>
          ? Cửa hàng này sẽ được chuyển vào thùng rác.
        </p>
      </Modal>

      {/* Restore Confirmation Modal */}
      <Modal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        title="Khôi phục cửa hàng"
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low transition-colors"
              onClick={() => setShowRestoreModal(false)}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-6 py-2 text-sm font-bold text-white rounded-lg bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={restoreStoreMutation.isPending}
              onClick={handleRestoreStore}
              type="button"
            >
              {restoreStoreMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục cửa hàng'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70 py-2">
          Bạn có chắc chắn muốn khôi phục cửa hàng{' '}
          <span className="font-bold text-on-surface">
            {selectedStore?.name}
          </span>
          ? Cửa hàng này sẽ được khôi phục hoạt động bình thường trong hệ thống.
        </p>
      </Modal>
    </>
  );
}
