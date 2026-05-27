import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  ArrowLeft,
  DollarSign,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  Plus,
  AlertCircle,
  TrendingDown,
  ShieldAlert,
  Info,
  Layers,
  Store,
  MapPin,
  Check,
  X,
  History,
  RotateCcw,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import {
  useStoreDetail,
  useVariantPrices,
  useDeletedVariantPrices,
  useCreateVariantPrice,
  useUpdateVariantPrice,
  useDeleteVariantPrice,
  useRestoreVariantPrice,
  useStoreVariantSearch
} from '../../../hooks/useStore';
import { StoreVariantPrice, StoreVariantPriceStatus } from '../../../types/store';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import Modal from '../../../components/common/Modal';
import ConfirmModal from '../../../components/common/ConfirmModal';
import Pagination from '../../../components/common/Pagination';

// Helper to get local date-time string
const getLocalISOString = (date = new Date()) => {
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};

// Zod Schema for Price adjustments
const priceFormSchema = z.object({
  sellingPrice: z.number()
    .min(0, 'Giá bán lẻ không được nhỏ hơn 0'),
  currency: z.string().min(1, 'Tiền tệ không được để trống'),
  startAt: z.string().min(1, 'Thời điểm bắt đầu là bắt buộc'),
  hasEndAt: z.boolean().default(false),
  endAt: z.string().optional(),
  status: z.enum(['DRAFT', 'APPROVED', 'DISABLED']).default('DRAFT'),
}).refine(data => {
  if (data.hasEndAt && !data.endAt) {
    return false;
  }
  return true;
}, {
  message: 'Vui lòng nhập ngày giờ kết thúc hiệu lực',
  path: ['endAt'],
}).refine(data => {
  if (data.hasEndAt && data.endAt && data.startAt && new Date(data.endAt) <= new Date(data.startAt)) {
    return false;
  }
  return true;
}, {
  message: 'Thời điểm kết thúc phải diễn ra sau thời điểm bắt đầu',
  path: ['endAt'],
});

type PriceFormValues = {
  sellingPrice: number;
  currency: string;
  startAt: string;
  hasEndAt: boolean;
  endAt?: string;
  status: StoreVariantPriceStatus;
};

export default function StoreProductVariantPricesPage() {
  const { storeId, variantId } = useParams<{ storeId: string; variantId: string }>();
  const navigate = useNavigate();

  // Form edit status
  const [isEditing, setIsEditing] = useState(false);
  const [editingPrice, setEditingPrice] = useState<StoreVariantPrice | null>(null);

  // Toggle show deleted prices only
  const [showDeleted, setShowDeleted] = useState(false);

  // Active prices list filter and page state
  const [activeSellingPrice, setActiveSellingPrice] = useState('');
  const [activeStatus, setActiveStatus] = useState<string>('');
  const [activeFromDate, setActiveFromDate] = useState('');
  const [activeToDate, setActiveToDate] = useState('');
  const [activePage, setActivePage] = useState(1);

  // Deleted prices list filter and page state
  const [deletedSellingPrice, setDeletedSellingPrice] = useState('');
  const [deletedPage, setDeletedPage] = useState(1);

  // Custom Modal confirmation states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [priceToDelete, setPriceToDelete] = useState<string | null>(null);
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);
  const [priceToRestore, setPriceToRestore] = useState<string | null>(null);

  // Form logic using React Hook Form & Zod
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PriceFormValues>({
    resolver: zodResolver(priceFormSchema) as any,
    defaultValues: {
      sellingPrice: 0,
      currency: 'VND',
      startAt: getLocalISOString(new Date()),
      hasEndAt: false,
      endAt: '',
      status: 'DRAFT',
    },
  });

  const watchHasEndAt = watch('hasEndAt');
  const watchStartAt = watch('startAt');

  // Sync endAt default when hasEndAt is checked
  useEffect(() => {
    if (watchHasEndAt) {
      const currentStart = watchStartAt ? new Date(watchStartAt) : new Date();
      setValue('endAt', getLocalISOString(new Date(currentStart.getTime() + 86400000 * 7)));
    } else {
      setValue('endAt', '');
    }
  }, [watchHasEndAt]);

  // Queries
  const { data: store, isLoading: isStoreLoading } = useStoreDetail(storeId || null);
  const { data: assignedData } = useStoreVariantSearch({
    storeId: storeId || undefined,
    page: 1,
    size: 250,
  });
  const currentVariant = assignedData?.content?.find(v => v.variantId === variantId);

  // Query paginated active schedules
  const { data: activePricesPage, isLoading: isPricesLoading, refetch: refetchPrices } = useVariantPrices(
    storeId || '',
    variantId || '',
    {
      sellingPrice: activeSellingPrice ? Number(activeSellingPrice) : undefined,
      status: activeStatus || undefined,
      fromDate: activeFromDate ? new Date(activeFromDate).toISOString().split('.')[0] : undefined,
      toDate: activeToDate ? new Date(activeToDate).toISOString().split('.')[0] : undefined,
      page: activePage,
      size: 5,
    }
  );

  // Query paginated deleted schedules (Trash Bin)
  const { data: deletedPricesPage, isLoading: isDeletedPricesLoading, refetch: refetchDeletedPrices } = useDeletedVariantPrices(
    storeId || '',
    variantId || '',
    {
      sellingPrice: deletedSellingPrice ? Number(deletedSellingPrice) : undefined,
      page: deletedPage,
      size: 5,
    }
  );

  // Extract arrays and counts
  const prices = activePricesPage?.content || [];
  const totalActivePages = activePricesPage?.totalPages || 0;
  const totalActiveElements = activePricesPage?.totalElements || 0;

  const deletedPrices = deletedPricesPage?.content || [];
  const totalDeletedPages = deletedPricesPage?.totalPages || 0;
  const totalDeletedElements = deletedPricesPage?.totalElements || 0;

  // Mutations
  const createPriceMutation = useCreateVariantPrice(storeId || '', variantId || '');
  const updatePriceMutation = useUpdateVariantPrice(storeId || '', variantId || '');
  const deletePriceMutation = useDeleteVariantPrice(storeId || '', variantId || '');
  const restorePriceMutation = useRestoreVariantPrice(storeId || '', variantId || '');

  // Reset form helper
  const handleResetForm = () => {
    setIsEditing(false);
    setEditingPrice(null);
    reset({
      sellingPrice: 0,
      currency: 'VND',
      startAt: getLocalISOString(new Date()),
      hasEndAt: false,
      endAt: '',
      status: 'DRAFT',
    });
  };

  // Load schedule for editing
  const handleEditInit = (p: StoreVariantPrice) => {
    setIsEditing(true);
    setEditingPrice(p);
    reset({
      sellingPrice: p.sellingPrice,
      currency: p.currency,
      startAt: p.startAt.substring(0, 16),
      hasEndAt: !!p.endAt,
      endAt: p.endAt ? p.endAt.substring(0, 16) : '',
      status: p.status,
    });
    toast.success(`Đang chỉnh sửa lịch giá: ${formatPrice(p.sellingPrice, p.currency)}`);
  };

  // Submit new or updated price schedule
  const onSubmitForm = (data: PriceFormValues) => {
    const payload = {
      sellingPrice: data.sellingPrice,
      currency: data.currency,
      startAt: new Date(data.startAt).toISOString().split('.')[0],
      endAt: data.hasEndAt && data.endAt ? new Date(data.endAt).toISOString().split('.')[0] : undefined,
      status: data.status,
    };

    if (isEditing && editingPrice) {
      updatePriceMutation.mutate(
        { priceId: editingPrice.id, data: payload },
        {
          onSuccess: () => {
            handleResetForm();
            refetchPrices();
            refetchDeletedPrices();
          },
        }
      );
    } else {
      createPriceMutation.mutate(payload, {
        onSuccess: () => {
          handleResetForm();
          refetchPrices();
          refetchDeletedPrices();
        },
      });
    }
  };

  // Trigger modal for soft delete price schedule
  const handleDelete = (priceId: string) => {
    setPriceToDelete(priceId);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (priceToDelete) {
      deletePriceMutation.mutate(priceToDelete, {
        onSuccess: () => {
          refetchPrices();
          refetchDeletedPrices();
          setDeleteConfirmOpen(false);
          setPriceToDelete(null);
        },
      });
    }
  };

  // Trigger modal for restore price schedule from trash bin
  const handleRestore = (priceId: string) => {
    setPriceToRestore(priceId);
    setRestoreConfirmOpen(true);
  };

  const confirmRestore = () => {
    if (priceToRestore) {
      restorePriceMutation.mutate(priceToRestore, {
        onSuccess: () => {
          refetchPrices();
          refetchDeletedPrices();
          setRestoreConfirmOpen(false);
          setPriceToRestore(null);
        },
      });
    }
  };

  // Price currency formatting helper
  const formatPrice = (amount: number, curr: string = 'VND') => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: curr }).format(amount);
  };

  // Calculate price schedule current states
  const now = new Date();
  const getPriceStatusDetails = (p: StoreVariantPrice) => {
    const start = new Date(p.startAt);
    const end = p.endAt ? new Date(p.endAt) : null;
    const isPast = end ? end < now : false;
    const isActive = p.status === 'APPROVED' && start <= now && (!end || end > now);
    const isFuture = p.status === 'APPROVED' && start > now;

    return { isPast, isActive, isFuture };
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-slate-100 py-3.5 px-6">
        <IamBreadcrumbs
          items={[
            { label: 'Cửa hàng', to: '/stores' },
            { label: store?.name || 'Chi tiết cửa hàng', to: '/stores' },
            { label: 'Gán biến thể sản phẩm', to: `/stores/${storeId}/products` }
          ]}
          currentLabel="Lịch trình điều chỉnh giá"
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {/* Header section with back button */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <button
              onClick={() => navigate(`/stores/${storeId}/products`)}
              className="group flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors mb-2.5"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              Danh sách biến thể gán
            </button>
            <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-primary-brand" />
              Lịch trình điều chỉnh giá bán lẻ
            </h1>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Thiết lập giá bán theo thời điểm riêng cho từng điểm bán
            </p>
          </div>
        </div>

        {/* Metadata Banner Card */}
        {store && (
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 md:p-8 rounded-[32px] text-white shadow-xl shadow-indigo-600/10 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-[300px] h-[300px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="relative flex flex-col md:flex-row justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner flex-shrink-0">
                  <Store className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/60">Điểm bán hàng</div>
                  <div className="text-base font-bold mt-0.5">{store.name}</div>
                  <div className="text-xs text-white/80 font-medium mt-0.5">Mã cửa hàng: {store.code} | Địa chỉ: {store.addressLine}</div>
                </div>
              </div>
              <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner flex-shrink-0">
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/60">Thông số biến thể</div>
                  <div className="text-base font-bold mt-0.5">{currentVariant ? `${currentVariant.productName} - ${currentVariant.variantName}` : 'Biến thể được chọn'}</div>
                  <div className="text-xs text-white/80 font-medium mt-0.5">SKU: {currentVariant?.variantSku || '—'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stacked sequential full-width layout */}
        <div className="space-y-6">
          
          {/* Row 1: Pricing Form Card */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <h2 className="text-base font-bold text-slate-700">
                {isEditing ? 'Cập nhật lịch giá' : 'Thêm lịch giá mới'}
              </h2>
              {isEditing && (
                <button
                  onClick={handleResetForm}
                  className="text-xs font-bold text-rose-500 hover:underline"
                >
                  Hủy sửa (Tạo mới)
                </button>
              )}
            </div>

            {/* Safeguard informational alerts */}
            {isEditing && editingPrice && getPriceStatusDetails(editingPrice).isActive && (
              <div className="p-3.5 bg-amber-50 border border-amber-200/40 rounded-xl flex items-start gap-2.5 text-xs text-amber-700 leading-relaxed font-semibold">
                <AlertCircle className="w-4.5 h-4.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  Lưu ý: Mốc giá này đang có hiệu lực hoạt động. Hệ thống sẽ áp dụng quy tắc chặn chuyển trạng thái sang bản nháp để bảo vệ POS.
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmitForm as any)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                {/* Selling Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                    Giá bán lẻ (VND)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-extrabold text-sm">₫</span>
                    <input
                      type="number"
                      placeholder="0.00"
                      {...register('sellingPrice', { valueAsNumber: true })}
                      className={`w-full pl-8 pr-4 py-2.5 bg-slate-50 border rounded-xl text-sm outline-none transition-all font-bold text-slate-800 ${
                        errors.sellingPrice ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-200/40 focus:ring-2' : 'border-transparent hover:bg-slate-100/50 focus:bg-white focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20'
                      }`}
                    />
                  </div>
                  {errors.sellingPrice && (
                    <p className="text-rose-500 text-xs font-bold mt-1.5">{errors.sellingPrice.message}</p>
                  )}
                </div>

                {/* Status selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Trạng thái</label>
                  <select
                    {...register('status')}
                    disabled={isEditing && editingPrice && getPriceStatusDetails(editingPrice).isActive}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-transparent hover:bg-slate-100/50 focus:bg-white focus:border-primary-brand rounded-xl text-sm outline-none transition-all font-bold text-slate-700 disabled:opacity-60 cursor-pointer"
                  >
                    <option value="DRAFT">DRAFT (Bản nháp)</option>
                    <option value="APPROVED">APPROVED (Hoạt động)</option>
                    <option value="DISABLED">DISABLED (Tắt áp dụng)</option>
                  </select>
                </div>

                {/* From Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Thời điểm áp dụng</label>
                  <input
                    type="datetime-local"
                    {...register('startAt')}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm outline-none transition-all cursor-pointer font-mono font-bold text-slate-700 ${
                      errors.startAt ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-200/40 focus:ring-2' : 'border-transparent hover:bg-slate-100/50 focus:bg-white focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20'
                    }`}
                  />
                  {errors.startAt && (
                    <p className="text-rose-500 text-xs font-bold mt-1.5">{errors.startAt.message}</p>
                  )}
                </div>

                {/* To Date Checkbox and input */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="hasEndAt"
                      {...register('hasEndAt')}
                      className="w-4 h-4 rounded border-slate-300 text-primary-brand focus:ring-primary-brand"
                    />
                    <label htmlFor="hasEndAt" className="text-xs font-bold text-slate-500 uppercase tracking-widest cursor-pointer select-none">Thời điểm kết thúc</label>
                  </div>
                  <input
                    type="datetime-local"
                    {...register('endAt')}
                    disabled={!watch('hasEndAt')}
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm outline-none transition-all cursor-pointer font-mono font-bold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.endAt ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-200/40 focus:ring-2' : 'border-transparent hover:bg-slate-100/50 focus:bg-white focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20'
                    }`}
                  />
                  {watch('hasEndAt') && errors.endAt && (
                    <p className="text-rose-500 text-xs font-bold mt-1.5">{errors.endAt.message}</p>
                  )}
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={createPriceMutation.isPending || updatePriceMutation.isPending || isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 whitespace-nowrap text-sm mt-3"
              >
                <Check className="w-4 h-4" />
                {createPriceMutation.isPending || updatePriceMutation.isPending || isSubmitting
                  ? 'Đang xử lý...'
                  : isEditing
                  ? 'Cập nhật lịch giá'
                  : 'Thiết lập lịch giá mới'}
              </button>
            </form>
          </div>

          {/* Row 2: Combined Pricing Schedules list */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm space-y-4">
            
            {/* Header section with Dynamic Titles and Combined Trash toggle button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-50 pb-4 gap-3">
              <div className="flex items-center gap-2">
                {showDeleted ? (
                  <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center border border-rose-100">
                    <Trash2 className="w-5 h-5 text-rose-500" />
                  </div>
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                    <History className="w-5 h-5 text-slate-500" />
                  </div>
                )}
                <div>
                  <h2 className="text-base font-bold text-slate-700">
                    {showDeleted ? 'Thùng rác lịch giá đã xóa' : 'Lịch trình điều chỉnh'}
                  </h2>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    {showDeleted ? 'Xem và khôi phục các lịch trình giá cũ đã xóa' : 'Quản lý các mốc thời điểm điều chỉnh giá bán lẻ'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => {
                    setShowDeleted(!showDeleted);
                    setActivePage(1);
                    setDeletedPage(1);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
                    showDeleted
                      ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 shadow-sm shadow-rose-100/30'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                  title={showDeleted ? 'Xem lịch trình đang hoạt động' : 'Xem lịch trình đã xóa'}
                >
                  <Trash2 className={`w-3.5 h-3.5 ${showDeleted ? 'text-rose-500' : 'text-slate-400'}`} />
                  <span>{showDeleted ? 'Xem Lịch hoạt động' : 'Xem Thùng rác'}</span>
                </button>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${
                  showDeleted ? 'bg-rose-50 border-rose-200/55 text-rose-500' : 'bg-slate-50 border-slate-200/55 text-slate-500'
                }`}>
                  {showDeleted ? totalDeletedElements : totalActiveElements} mốc
                </span>
              </div>
            </div>

            {/* Advanced Search & Filtering Box depending on showDeleted */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100/80">
              {showDeleted ? (
                /* Deleted Prices price filter */
                <div className="space-y-1.5 max-w-sm">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Lọc theo giá bán đã xóa</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-extrabold text-sm">₫</span>
                    <input
                      type="number"
                      placeholder="Lọc giá tối thiểu đã xóa (>=)..."
                      value={deletedSellingPrice}
                      onChange={e => {
                        setDeletedSellingPrice(e.target.value);
                        setDeletedPage(1);
                      }}
                      className="w-full pl-8 pr-4 py-2 bg-white border border-slate-200 hover:border-slate-350 focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20 outline-none rounded-xl text-xs font-bold text-slate-700 transition-all placeholder:text-slate-400 placeholder:font-normal"
                    />
                  </div>
                </div>
              ) : (
                /* Active Prices filters standard 2-row grid layout */
                <div className="space-y-4">
                  
                  {/* Row 1: Primary Filters (Price & Status) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    {/* Price Filter Column */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-455">Lọc theo giá bán</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-extrabold text-sm">₫</span>
                        <input
                          type="number"
                          placeholder="Lọc giá tối thiểu (>=)..."
                          value={activeSellingPrice}
                          onChange={e => {
                            setActiveSellingPrice(e.target.value);
                            setActivePage(1);
                          }}
                          className="w-full pl-8 pr-4 py-2 bg-white border border-slate-200 hover:border-slate-350 focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20 outline-none rounded-xl text-xs font-bold text-slate-700 transition-all placeholder:text-slate-455 placeholder:font-semibold"
                        />
                      </div>
                    </div>

                    {/* Status Filter Column */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-455">Trạng thái áp dụng</label>
                      <select
                        value={activeStatus}
                        onChange={e => {
                          setActiveStatus(e.target.value);
                          setActivePage(1);
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 hover:border-slate-350 focus:border-primary-brand rounded-xl text-xs font-bold text-slate-600 cursor-pointer transition-all"
                      >
                        <option value="">Tất cả trạng thái</option>
                        <option value="DRAFT">DRAFT (Bản nháp)</option>
                        <option value="APPROVED">APPROVED (Hoạt động)</option>
                        <option value="DISABLED">DISABLED (Tắt áp dụng)</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2: Temporal Filter Column */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* From Date Filter Column */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-455">Thời điểm bắt đầu (Từ ngày)</label>
                      <input
                        type="datetime-local"
                        value={activeFromDate}
                        onChange={e => {
                          setActiveFromDate(e.target.value);
                          setActivePage(1);
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 hover:border-slate-350 focus:border-primary-brand rounded-xl text-xs font-bold text-slate-600 font-mono transition-all cursor-pointer"
                      />
                    </div>

                    {/* To Date Filter Column */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-455">Thời điểm bắt đầu (Đến ngày)</label>
                      <input
                        type="datetime-local"
                        value={activeToDate}
                        onChange={e => {
                          setActiveToDate(e.target.value);
                          setActivePage(1);
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 hover:border-slate-350 focus:border-primary-brand rounded-xl text-xs font-bold text-slate-600 font-mono transition-all cursor-pointer"
                      />
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Dynamic list displaying depending on showDeleted */}
            {showDeleted ? (
              /* Deleted prices view */
              isDeletedPricesLoading ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {deletedPrices.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-350">
                        <Trash2 className="w-6 h-6 text-slate-300" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-600">Thùng rác trống</p>
                        <p className="text-xs text-slate-400">Không tìm thấy lịch giá đã xóa nào.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50/50">
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Mức giá
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Trạng thái cũ
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Bắt đầu
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-right text-slate-400 font-be-vietnam whitespace-nowrap">
                              Hành động
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {deletedPrices.map(p => (
                            <tr key={p.id} className="transition-colors hover:bg-slate-50/30">
                              <td className="px-6 py-3.5 whitespace-nowrap">
                                <span className="text-sm font-black text-slate-800">
                                  {formatPrice(p.sellingPrice, p.currency)}
                                </span>
                              </td>
                              <td className="px-6 py-3.5 whitespace-nowrap">
                                <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-500">
                                  {p.status}
                                </span>
                              </td>
                              <td className="px-6 py-3.5 text-xs text-slate-600 font-semibold whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{new Date(p.startAt).toLocaleString('vi-VN')}</span>
                                </div>
                              </td>
                              <td className="px-6 py-3.5 text-right whitespace-nowrap">
                                <button
                                  onClick={() => handleRestore(p.id)}
                                  disabled={restorePriceMutation.isPending}
                                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-emerald-600 hover:text-white bg-emerald-50 hover:bg-emerald-500 rounded-xl border border-emerald-100/50 transition-all active:scale-95 disabled:opacity-55"
                                  title="Khôi phục mốc lịch giá này"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Khôi phục
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Pagination footer for deleted prices (always displayed) */}
                  <div className="p-4 border-t border-slate-100 bg-slate-50/10 rounded-b-2xl">
                    <Pagination
                      currentPage={deletedPage}
                      pageSize={5}
                      totalPage={totalDeletedPages > 0 ? totalDeletedPages : 1}
                      totalElements={totalDeletedElements}
                      handlePagination={setDeletedPage}
                    />
                  </div>
                </div>
              )
            ) : (
              /* Active prices view */
              isPricesLoading ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {prices.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-350">
                        <DollarSign className="w-6 h-6 text-slate-300" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-600">Không tìm thấy lịch</p>
                        <p className="text-xs text-slate-400">Không có mốc lịch giá nào phù hợp với bộ lọc lựa chọn.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50/50">
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Mức giá
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Trạng thái
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Bắt đầu
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                              Kết thúc
                            </th>
                            <th className="px-6 py-4 text-[10px] font-bold tracking-widest uppercase text-right text-slate-400 font-be-vietnam whitespace-nowrap">
                              Hành động
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {prices.map(p => {
                            const { isPast, isActive, isFuture } = getPriceStatusDetails(p);

                            return (
                              <tr key={p.id} className="transition-colors hover:bg-slate-50/30">
                                <td className="px-6 py-3.5 whitespace-nowrap">
                                  <span className="text-sm font-black text-slate-800">
                                    {formatPrice(p.sellingPrice, p.currency)}
                                  </span>
                                </td>
                                <td className="px-6 py-3.5 whitespace-nowrap">
                                  {isActive && (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-100/60 text-emerald-700 border border-emerald-200/40 shadow-sm">
                                      Active
                                    </span>
                                  )}
                                  {isFuture && (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100/50">
                                      Lên lịch
                                    </span>
                                  )}
                                  {isPast && (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-500">
                                      Lịch sử
                                    </span>
                                  )}
                                  {p.status === 'DRAFT' && (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100/50">
                                      Nháp
                                    </span>
                                  )}
                                  {p.status === 'DISABLED' && (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-50 text-rose-500 border border-rose-100/50">
                                      Tắt
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-3.5 text-xs text-slate-600 font-semibold whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{new Date(p.startAt).toLocaleString('vi-VN')}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-3.5 text-xs text-slate-600 font-semibold whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{p.endAt ? new Date(p.endAt).toLocaleString('vi-VN') : 'Không giới hạn'}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-3.5 text-right whitespace-nowrap">
                                  <div className="flex items-center gap-1.5 justify-end">
                                    {isPast ? (
                                      <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-1 rounded border border-slate-200">
                                        <ShieldAlert className="w-3 h-3" />
                                        Lịch sử
                                      </div>
                                    ) : (
                                      <>
                                        <button
                                          onClick={() => handleEditInit(p)}
                                          className="flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:text-primary-brand bg-slate-50 hover:bg-slate-100 rounded-lg transition-all border border-slate-200 active:scale-95"
                                          title="Sửa lịch giá"
                                        >
                                          <Edit2 className="w-3 h-3" />
                                          Sửa
                                        </button>
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          disabled={deletePriceMutation.isPending}
                                          className="flex items-center justify-center p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-100 transition-all active:scale-95"
                                          title="Xóa lịch giá"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Pagination footer for active prices (always displayed) */}
                  <div className="p-4 border-t border-slate-100 bg-slate-50/10 rounded-b-2xl">
                    <Pagination
                      currentPage={activePage}
                      pageSize={5}
                      totalPage={totalActivePages > 0 ? totalActivePages : 1}
                      totalElements={totalActiveElements}
                      handlePagination={setActivePage}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        </div>

      {/* Delete Price Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setPriceToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Xác nhận xóa lịch giá"
        description="Bạn có chắc chắn muốn xóa lịch trình điều chỉnh giá bán lẻ này không? Mốc giá này sẽ được chuyển vào Thùng rác và tạm thời vô hiệu lực."
        confirmLabel={deletePriceMutation.isPending ? 'Đang xóa...' : 'Đồng ý xóa'}
        variant="danger"
        isLoading={deletePriceMutation.isPending}
      />

      {/* Restore Price Confirmation Modal */}
      <ConfirmModal
        isOpen={restoreConfirmOpen}
        onClose={() => {
          setRestoreConfirmOpen(false);
          setPriceToRestore(null);
        }}
        onConfirm={confirmRestore}
        title="Xác nhận khôi phục lịch giá"
        description="Bạn có chắc chắn muốn khôi phục lịch trình điều chỉnh giá bán lẻ này không? Mốc giá này sẽ được đưa trở lại danh sách hoạt động bình thường."
        confirmLabel={restorePriceMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục ngay'}
        variant="success"
        isLoading={restorePriceMutation.isPending}
      />

    </div>
  </div>
);
}
