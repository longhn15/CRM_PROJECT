import { useState, useEffect, Fragment } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Package,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  Search,
  Settings2,
  TrendingDown,
  ShieldAlert,
  Info,
  Layers,
  Store,
  MapPin,
  Phone,
  DollarSign,
  Calendar,
  Clock,
  RotateCcw
} from 'lucide-react';

import {
  useStoreDetail,
  useStoreVariantSearch,
  useAssignVariants,
  useUpdateStoreVariant,
  useDeleteStoreVariant,
  useVariantPrices,
  useCreateVariantPrice,
  useUpdateVariantPrice,
  useDeleteVariantPrice,
  useRestoreVariantPrice
} from '../../../hooks/useStore';
import { useProductSearch, useProductDetail } from '../../../hooks/useCatalog';
import { StoreVariant, StoreVariantStatus, StoreVariantPrice, StoreVariantPriceStatus } from '../../../types/store';
import Pagination from '../../../components/common/Pagination';
import Modal from '../../../components/common/Modal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';

// Zod schema for editing a single store variant assignment
const editSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE'] as const),
  isSellable: z.boolean(),
  isDisplayed: z.boolean(),
  reorderPoint: z.number().min(0, 'Điểm đặt hàng lại không được nhỏ hơn 0'),
  safetyStock: z.number().min(0, 'Tồn kho an toàn không được nhỏ hơn 0'),
});

type EditFormValues = z.infer<typeof editSchema>;

export default function StoreProductsPage() {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();

  // Dialog/Modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<StoreVariant | null>(null);
  const [deletingVariant, setDeletingVariant] = useState<StoreVariant | null>(null);
  // Search & Filters for Store Variants
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const handleResetFilters = () => {
    setSearchKeyword('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  // Search products inside assignment dialog
  const [productSearchInput, setProductSearchInput] = useState('');
  const [productQuery, setProductQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [checkedVariants, setCheckedVariants] = useState<Record<string, {
    checked: boolean;
    reorderPoint: number;
    safetyStock: number;
    isSellable: boolean;
    isDisplayed: boolean;
  }>>({});

  // Fetch Store details
  const { data: store, isLoading: isStoreLoading } = useStoreDetail(storeId || null);

  // Fetch variants assigned to this store
  const {
    data: assignedData,
    isLoading: isAssignedLoading,
    isFetching: isAssignedFetching,
    refetch: refetchAssigned
  } = useStoreVariantSearch({
    storeId: storeId || undefined,
    keyword: searchKeyword || undefined,
    status: statusFilter || undefined,
    page: currentPage,
    size: pageSize,
  });

  const assignedVariants = assignedData?.content ?? [];
  const totalElements = assignedData?.totalElements ?? 0;
  const totalPages = assignedData?.totalPages ?? 0;

  // Fetch products search inside assignment dialog
  const { data: productsData, isLoading: isProductsLoading } = useProductSearch(
    {
      keyword: productQuery || undefined,
      status: 'ACTIVE',
      size: 20
    },
    !!productQuery
  );
  const productsList = productsData?.content ?? [];

  // Fetch selected product detail to get all its variants
  const { data: productDetail, isLoading: isProductDetailLoading } = useProductDetail(selectedProductId);

  // Fetch existing store variants for this product to prevent duplicate assignments
  const { data: existingStoreVariantsData } = useStoreVariantSearch(
    {
      storeId: storeId || undefined,
      productId: selectedProductId || undefined,
      size: 200
    },
    !!selectedProductId
  );
  const existingVariantIds = new Set(
    (existingStoreVariantsData?.content ?? []).map(sv => sv.variantId)
  );

  // Mutations
  const assignMutation = useAssignVariants(storeId || '');
  const updateMutation = useUpdateStoreVariant(storeId || '');
  const deleteMutation = useDeleteStoreVariant(storeId || '');

  // Form for editing assignment
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      status: 'ACTIVE',
      isSellable: true,
      isDisplayed: true,
      reorderPoint: 0,
      safetyStock: 0
    }
  });

  // Load variant values into edit form
  useEffect(() => {
    if (editingVariant) {
      reset({
        status: editingVariant.status,
        isSellable: editingVariant.isSellable,
        isDisplayed: editingVariant.isDisplayed,
        reorderPoint: editingVariant.reorderPoint,
        safetyStock: editingVariant.safetyStock
      });
    }
  }, [editingVariant, reset]);

  // Handle edit form submit
  const onEditSubmit = async (data: EditFormValues) => {
    if (!editingVariant) return;
    try {
      await updateMutation.mutateAsync({
        id: editingVariant.id,
        data: {
          status: data.status,
          isSellable: data.isSellable,
          isDisplayed: data.isDisplayed,
          reorderPoint: data.reorderPoint,
          safetyStock: data.safetyStock
        }
      });
      setEditingVariant(null);
      refetchAssigned();
    } catch (e) {
      // Handled by react query error toast
    }
  };

  // Reset checked variants when selected product changes or existing assignments load
  useEffect(() => {
    if (productDetail) {
      const initial: typeof checkedVariants = {};
      productDetail.variants?.forEach((v: any) => {
        const isAssigned = existingVariantIds.has(v.id);
        initial[v.id] = {
          checked: isAssigned,
          reorderPoint: 0,
          safetyStock: 0,
          isSellable: true,
          isDisplayed: true
        };
      });
      setCheckedVariants(initial);
    } else {
      setCheckedVariants({});
    }
  }, [productDetail, existingStoreVariantsData]);

  // Handle checked toggle
  const handleToggleChecked = (variantId: string) => {
    if (existingVariantIds.has(variantId)) return;
    setCheckedVariants(prev => ({
      ...prev,
      [variantId]: {
        ...prev[variantId],
        checked: !prev[variantId]?.checked
      }
    }));
  };

  // Handle config updates for checked variants
  const handleConfigChange = (variantId: string, field: 'reorderPoint' | 'safetyStock' | 'isSellable' | 'isDisplayed', value: any) => {
    if (existingVariantIds.has(variantId)) return;
    setCheckedVariants(prev => ({
      ...prev,
      [variantId]: {
        ...prev[variantId],
        [field]: value
      }
    }));
  };

  // Handle bulk assignment submit
  const handleAssignSubmit = async () => {
    const selectedItems = Object.entries(checkedVariants)
      .filter(([variantId, v]) => v.checked && !existingVariantIds.has(variantId))
      .map(([variantId, v]) => ({
        variantId,
        productId: selectedProductId,
        isSellable: v.isSellable,
        isDisplayed: v.isDisplayed,
        reorderPoint: v.reorderPoint,
        safetyStock: v.safetyStock
      }));

    if (selectedItems.length === 0) {
      toast.error('Vui lòng chọn ít nhất một biến thể để gán');
      return;
    }

    try {
      await assignMutation.mutateAsync({
        items: selectedItems
      });
      setIsAssignModalOpen(false);
      setSelectedProductId('');
      setCheckedVariants({});
      refetchAssigned();
    } catch (e) {
      // Handled by hook error toast
    }
  };

  // Handle single deletion/unassignment
  const handleDeleteConfirm = async () => {
    if (!deletingVariant) return;
    try {
      await deleteMutation.mutateAsync(deletingVariant.id);
      setDeletingVariant(null);
      refetchAssigned();
    } catch (e) {
      // Handled by hook
    }
  };

  return (
    <>
      <div className="space-y-6">
        <IamBreadcrumbs
          items={[
            { label: 'Cửa hàng', to: '/stores' },
            { label: store?.name || 'Chi tiết cửa hàng', to: `/stores` }
          ]}
          currentLabel="Sản phẩm của cửa hàng"
        />

        {/* Back action */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/stores')}
            className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary-brand transition-colors"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Quay lại Quản lý Cửa hàng</span>
          </button>
        </div>

        {/* Premium Bento Store Header */}
        {store && (
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 md:p-8 rounded-[32px] text-white shadow-xl shadow-indigo-600/10 relative overflow-hidden">
            {/* Glow effect */}
            <div className="absolute right-0 top-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute left-1/3 bottom-0 w-[200px] h-[200px] bg-white/5 rounded-full blur-3xl translate-y-1/3 pointer-events-none" />

            <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1 min-w-0 w-full">
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner flex-shrink-0 aspect-square">
                  <Store className="w-8 h-8 text-white" />
                </div>
                <div className="min-w-0 flex-1 w-full">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-tight font-headline">
                      {store.name}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 border border-white/30 whitespace-nowrap">
                      {store.code}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs font-semibold text-white/80">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-white/50 flex-shrink-0" />
                      <span className="truncate">
                        {[store.addressLine, store.ward, store.district, store.province].filter(Boolean).join(', ') || 'Chưa cập nhật địa chỉ'}
                      </span>
                    </div>
                    {store.phone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-white/50 flex-shrink-0" />
                        <span>{store.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-stretch lg:self-auto justify-start lg:justify-end flex-shrink-0">
                <div className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
                  <div className="text-[10px] uppercase font-black tracking-widest text-white/50">Trạng thái</div>
                  <div className="text-sm font-bold mt-0.5 whitespace-nowrap">
                    {store.status === 'ACTIVE' ? 'Hoạt động' : store.status === 'INACTIVE' ? 'Ngưng hoạt động' : 'Bảo trì'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Subheader and Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary-brand" />
              <span>Danh sách biến thể gán</span>
            </h2>
            <p className="text-xs text-slate-400 font-medium">Quản lý các biến thể sản phẩm đã được phân phối tại cửa hàng này</p>
          </div>
          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {(searchKeyword || statusFilter) && (
              <button
                onClick={handleResetFilters}
                title="Xóa toàn bộ bộ lọc đang áp dụng"
                className="p-3 text-slate-400 bg-slate-50 border border-slate-200/50 hover:border-rose-200 hover:text-rose-500 hover:bg-rose-50/50 rounded-xl transition-all active:scale-90 flex items-center justify-center shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 whitespace-nowrap text-sm"
            >
              <Plus className="w-4 h-4" />
              Gán sản phẩm mới
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
            {/* Search keyword - 70% width */}
            <div className="relative w-full sm:w-[70%]">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Tìm sản phẩm, biến thể, SKU..."
                value={searchKeyword}
                onChange={e => {
                  setSearchKeyword(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-transparent hover:bg-slate-100/50 rounded-xl text-sm focus:bg-white focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-700"
              />
            </div>

            {/* Status Filter - 30% width */}
            <div className="relative w-full sm:w-[30%]">
              <select
                value={statusFilter}
                onChange={e => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-transparent hover:bg-slate-100/50 rounded-xl text-sm focus:bg-white focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20 outline-none transition-all cursor-pointer font-bold text-slate-700 appearance-none"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          {isAssignedFetching && (
            <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-50 bg-slate-50/50">
              <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
              <span>Đang tải dữ liệu...</span>
            </div>
          )}

          {isAssignedLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
            </div>
          ) : assignedVariants.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                <Package className="w-8 h-8" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-base font-bold text-slate-700">Cửa hàng chưa được gán sản phẩm nào</p>
                <p className="text-sm text-slate-400">Nhấp vào "Gán sản phẩm mới" để bắt đầu thiết lập.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                      Biến thể / Sản phẩm
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                      Trạng thái
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                      Bán hàng / Hiển thị
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                      Đặt hàng lại
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-400 font-be-vietnam whitespace-nowrap">
                      Tồn an toàn
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-slate-400 font-be-vietnam whitespace-nowrap">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignedVariants.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/30">
                      {/* Name & SKU */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                            <Package className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-800">
                              {item.variantName || 'Mặc định'}
                            </div>
                            <div className="text-xs text-slate-400 font-medium mt-0.5">
                              Mã SKU: <span className="font-mono font-bold text-slate-500">{item.variantSku || '—'}</span> | SP: {item.productName}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            item.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/30'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.status === 'ACTIVE' ? 'Đang bán' : 'Ngưng bán'}
                        </span>
                      </td>

                      {/* Sellable / Displayed */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4 text-xs">
                          <span className="flex items-center gap-1 font-semibold text-slate-600">
                            {item.isSellable ? (
                              <Check className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <X className="w-4 h-4 text-rose-500" />
                            )}
                            Bán được
                          </span>
                          <span className="flex items-center gap-1 font-semibold text-slate-600">
                            {item.isDisplayed ? (
                              <Check className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <X className="w-4 h-4 text-rose-500" />
                            )}
                            Hiển thị
                          </span>
                        </div>
                      </td>

                      {/* Reorder Point */}
                      <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <TrendingDown className="w-3.5 h-3.5 text-slate-400" />
                          {item.reorderPoint}
                        </div>
                      </td>

                      {/* Safety Stock */}
                      <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
                          {item.safetyStock}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => navigate(`/stores/${storeId}/products/${item.variantId}/prices`)}
                            className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                            title="Điều chỉnh giá biến thể"
                          >
                            <DollarSign className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingVariant(item)}
                            className="p-2 text-slate-400 hover:text-primary-brand hover:bg-primary-brand/5 rounded-xl transition-all"
                            title="Chỉnh sửa thông số gán"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingVariant(item)}
                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                            title="Hủy gán khỏi cửa hàng"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination is always displayed, as requested by the user */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/10">
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalPage={totalPages > 0 ? totalPages : 1}
              totalElements={totalElements}
              handlePagination={setCurrentPage}
            />
          </div>
        </div>
      </div>

      {/* Bulk Assign Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setProductSearchInput('');
          setProductQuery('');
          setSelectedProductId('');
          setCheckedVariants({});
        }}
        title="Gán sản phẩm & biến thể vào cửa hàng"
        size="4xl"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              onClick={() => {
                setIsAssignModalOpen(false);
                setProductSearchInput('');
                setProductQuery('');
                setSelectedProductId('');
                setCheckedVariants({});
              }}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleAssignSubmit}
              disabled={assignMutation.isPending || !selectedProductId}
              className="px-6 py-2.5 text-sm font-black text-white bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assignMutation.isPending ? 'Đang gán...' : 'Xác nhận gán'}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500">
              Bước 1: Chọn sản phẩm trong hệ thống
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Nhập tên sản phẩm, mã sản phẩm hoặc barcode biến thể..."
                  value={productSearchInput}
                  onChange={e => setProductSearchInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      setProductQuery(productSearchInput);
                    }
                  }}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:bg-white focus:border-primary-brand focus:ring-2 focus:ring-primary-brand/20 transition-all font-medium text-slate-700"
                />
              </div>
              <button
                type="button"
                onClick={() => setProductQuery(productSearchInput)}
                className="px-5 py-2.5 bg-primary-brand text-white font-bold rounded-xl text-sm hover:opacity-90 active:scale-95 transition-all whitespace-nowrap shadow-md shadow-primary-brand/10"
              >
                Tìm kiếm
              </button>
            </div>

            {/* List of matching products */}
            {productQuery ? (
              <div className="max-h-36 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100 bg-white shadow-sm">
                {isProductsLoading ? (
                  <div className="p-4 text-center text-xs text-slate-400 font-bold flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                    <span>Đang tìm kiếm sản phẩm...</span>
                  </div>
                ) : productsList.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 font-medium">
                    Không tìm thấy sản phẩm nào khớp với từ khóa "{productQuery}"
                  </div>
                ) : (
                  productsList.map(prod => (
                    <button
                      key={prod.id}
                      onClick={() => setSelectedProductId(prod.id)}
                      className={`w-full text-left p-3.5 text-sm flex items-center justify-between transition-colors ${
                        selectedProductId === prod.id
                          ? 'bg-primary-brand/10 font-bold text-primary-brand'
                          : 'hover:bg-slate-50/50 text-slate-700'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-slate-800">{prod.name}</span>
                        {prod.brandName && (
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                            Thương hiệu: {prod.brandName}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400 font-mono font-bold uppercase tracking-wider bg-slate-50 border border-slate-200/50 px-2 py-0.5 rounded-md">
                        {prod.code}
                      </span>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 font-semibold bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                Nhập từ khóa tìm kiếm (tên sản phẩm, mã sản phẩm hoặc barcode biến thể) và nhấn "Tìm kiếm" để bắt đầu.
              </div>
            )}
          </div>

          {selectedProductId && (
            <div className="space-y-5 pt-4 border-t border-slate-100">
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500">
                Bước 2: Cấu hình biến thể của sản phẩm
              </label>

              {isProductDetailLoading ? (
                <div className="p-6 text-center text-xs text-slate-400 font-bold flex items-center justify-center gap-2 bg-slate-50/50 border border-slate-200/50 rounded-xl">
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                  <span>Đang tải thông tin chi tiết sản phẩm...</span>
                </div>
              ) : (
                productDetail && (
                  <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 flex flex-col md:flex-row gap-5 items-start">
                    {/* Image Column */}
                    <div className="w-full md:w-32 h-32 bg-white rounded-xl border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {productDetail.media && productDetail.media.length > 0 ? (
                        <img
                          src={productDetail.media[0].url}
                          alt={productDetail.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-slate-400 flex flex-col items-center gap-1">
                          <Package className="w-8 h-8 text-slate-300" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Không có ảnh</span>
                        </div>
                      )}
                    </div>

                    {/* Text Details Column */}
                    <div className="flex-1 space-y-3 w-full">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black uppercase tracking-wider bg-slate-200/60 border border-slate-300/40 text-slate-600 px-2 py-0.5 rounded-md">
                          {productDetail.code}
                        </span>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          productDetail.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                            : productDetail.status === 'INACTIVE'
                            ? 'bg-amber-50 text-amber-600 border-amber-100'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {productDetail.status === 'ACTIVE' ? 'Hoạt động' : productDetail.status === 'INACTIVE' ? 'Ngừng hoạt động' : productDetail.status}
                        </span>
                      </div>

                      <h4 className="text-base font-black text-slate-800">{productDetail.name}</h4>

                      {productDetail.description && (
                        <p className="text-xs text-slate-500 font-medium line-clamp-2 bg-white/50 p-2.5 rounded-xl border border-slate-100">
                          {productDetail.description}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <div className="flex flex-col bg-white p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Danh mục</span>
                          <span className="text-xs font-bold text-slate-700 mt-0.5">{productDetail.category?.name || '—'}</span>
                        </div>
                        <div className="flex flex-col bg-white p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Thương hiệu</span>
                          <span className="text-xs font-bold text-slate-700 mt-0.5">{productDetail.brand?.name || '—'}</span>
                        </div>
                        <div className="flex flex-col bg-white p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Đơn vị tính</span>
                          <span className="text-xs font-bold text-slate-700 mt-0.5">{productDetail.unit?.name || '—'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}

              {isProductDetailLoading ? null : !productDetail?.variants || productDetail.variants.length === 0 ? (
                <div className="text-center py-6 text-sm text-slate-400 bg-slate-50 rounded-xl">
                  Sản phẩm này chưa được cấu hình biến thể nào.
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="max-h-[350px] overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/75 border-b border-slate-200/60 sticky top-0 backdrop-blur z-10 text-[10px] font-black tracking-wider uppercase text-slate-500">
                          <th className="px-4 py-3 text-center w-10">Chọn</th>
                          <th className="px-4 py-3 w-14">Ảnh</th>
                          <th className="px-4 py-3">Tên biến thể</th>
                          <th className="px-4 py-3">Mã SKU / Barcode</th>
                          <th className="px-4 py-3 text-center">Trạng thái gán</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {productDetail.variants.map((v: any) => {
                          const cfg = checkedVariants[v.id] || {
                            checked: false,
                            reorderPoint: 0,
                            safetyStock: 0,
                            isSellable: true,
                            isDisplayed: true
                          };
                          const isAlreadyAssigned = existingVariantIds.has(v.id);
                          const variantCover = v.media && v.media.length > 0 ? v.media[0].url : null;
                          return (
                            <Fragment key={v.id}>
                              <tr
                                className={`text-xs transition-colors ${
                                  isAlreadyAssigned
                                    ? 'bg-slate-50/50 opacity-60'
                                    : cfg.checked
                                    ? 'bg-primary-brand/[0.01]'
                                    : 'hover:bg-slate-50/30'
                                }`}
                              >
                                {/* Checkbox */}
                                <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                  <input
                                    type="checkbox"
                                    checked={cfg.checked || isAlreadyAssigned}
                                    disabled={isAlreadyAssigned}
                                    onChange={() => handleToggleChecked(v.id)}
                                    className={`w-4 h-4 rounded text-primary-brand cursor-pointer ${
                                      isAlreadyAssigned
                                        ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-100'
                                        : 'border-slate-300 focus:ring-primary-brand'
                                    }`}
                                  />
                                </td>

                                {/* Image */}
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  {variantCover ? (
                                    <img
                                      src={variantCover}
                                      alt={v.sku}
                                      className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                                    />
                                  ) : (
                                    <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                                      <Package className="w-4 h-4 text-slate-300" />
                                    </div>
                                  )}
                                </td>

                                {/* Name */}
                                <td className="px-4 py-3.5 font-semibold text-slate-700">
                                  {v.name || 'Mặc định'}
                                  {v.isDefault && (
                                    <span className="ml-1.5 inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-blue-50 text-blue-600 border border-blue-100">
                                      Mặc định
                                    </span>
                                  )}
                                </td>

                                {/* SKU & Barcode */}
                                <td className="px-4 py-3.5 text-slate-600">
                                  <div className="font-mono font-bold">{v.sku}</div>
                                  {v.barcode && (
                                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                      BC: {v.barcode}
                                    </div>
                                  )}
                                </td>

                                {/* Status */}
                                <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                  {isAlreadyAssigned ? (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-400 border border-slate-200/50">
                                      Đã gán
                                    </span>
                                  ) : cfg.checked ? (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-600 border border-emerald-100">
                                      Sẵn sàng gán
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 text-[10px] font-bold">Chưa chọn</span>
                                  )}
                                </td>
                              </tr>

                              {/* Configuration sub-row displayed when checked and not already assigned */}
                              {cfg.checked && !isAlreadyAssigned && (
                                <tr className="bg-primary-brand/[0.01]">
                                  <td colSpan={5} className="px-4 pb-4 pt-1">
                                    <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl ml-10">
                                      <div>
                                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                                          Điểm đặt lại
                                        </label>
                                        <input
                                          type="number"
                                          min={0}
                                          value={cfg.reorderPoint}
                                          onChange={e =>
                                            handleConfigChange(v.id, 'reorderPoint', parseInt(e.target.value) || 0)
                                          }
                                          className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:border-primary-brand rounded-lg text-xs outline-none focus:bg-white font-bold text-slate-700 transition-all"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                                          Tồn an toàn
                                        </label>
                                        <input
                                          type="number"
                                          min={0}
                                          value={cfg.safetyStock}
                                          onChange={e =>
                                            handleConfigChange(v.id, 'safetyStock', parseInt(e.target.value) || 0)
                                          }
                                          className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:border-primary-brand rounded-lg text-xs outline-none focus:bg-white font-bold text-slate-700 transition-all"
                                        />
                                      </div>
                                      <div className="flex flex-col justify-center items-center bg-slate-50/50 rounded-lg p-1.5 border border-slate-100">
                                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                                          Cho phép bán
                                        </label>
                                        <input
                                          type="checkbox"
                                          checked={cfg.isSellable}
                                          onChange={e => handleConfigChange(v.id, 'isSellable', e.target.checked)}
                                          className="w-4 h-4 text-primary-brand rounded border-slate-300 focus:ring-0 cursor-pointer"
                                        />
                                      </div>
                                      <div className="flex flex-col justify-center items-center bg-slate-50/50 rounded-lg p-1.5 border border-slate-100">
                                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                                          Hiển thị menu
                                        </label>
                                        <input
                                          type="checkbox"
                                          checked={cfg.isDisplayed}
                                          onChange={e => handleConfigChange(v.id, 'isDisplayed', e.target.checked)}
                                          className="w-4 h-4 text-primary-brand rounded border-slate-300 focus:ring-0 cursor-pointer"
                                        />
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* Edit Assigned Variant Modal */}
      <Modal
        isOpen={!!editingVariant}
        onClose={() => setEditingVariant(null)}
        title="Chỉnh sửa thông tin gán sản phẩm"
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              onClick={() => setEditingVariant(null)}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleSubmit(onEditSubmit)}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-black text-white bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all rounded-xl"
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-5">
          <div className="bg-slate-50/50 p-5 rounded-[24px] border border-slate-100 space-y-2 mb-4">
            <div className="flex items-center gap-2.5 text-slate-800 font-bold text-base">
              <Package className="w-5 h-5 text-slate-400" />
              <span>{editingVariant?.variantName || 'Biến thể'}</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">
              SKU: <span className="font-mono font-bold text-slate-600">{editingVariant?.variantSku || '—'}</span> | Sản phẩm: <span className="text-slate-500 font-semibold">{editingVariant?.productName}</span>
            </div>
          </div>

          <div className="space-y-5">
            {/* Row 1: Status */}
            <div>
              <label className="block text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2 ml-1">
                Trạng thái hoạt động
              </label>
              <div className="relative">
                <select
                  {...register('status')}
                  className="w-full bg-slate-50/50 border border-slate-200/50 hover:bg-slate-50 rounded-[16px] px-4 py-3.5 text-sm focus:bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 outline-none transition-all font-bold text-slate-700 cursor-pointer appearance-none"
                >
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Không hoạt động</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Row 2: Reorder Point & Safety Stock next to each other */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Reorder Point */}
              <div>
                <label className="block text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2 ml-1">
                  Điểm đặt hàng lại (Reorder Point)
                </label>
                <input
                  type="number"
                  min={0}
                  {...register('reorderPoint', { valueAsNumber: true })}
                  className="w-full bg-slate-50/50 border border-slate-200/50 hover:bg-slate-50 rounded-[16px] px-4 py-3.5 text-sm focus:bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 outline-none transition-all font-bold text-slate-700"
                />
                {errors.reorderPoint && (
                  <p className="text-xs text-rose-500 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.reorderPoint.message}
                  </p>
                )}
              </div>

              {/* Safety Stock */}
              <div>
                <label className="block text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2 ml-1">
                  Tồn kho an toàn (Safety Stock)
                </label>
                <input
                  type="number"
                  min={0}
                  {...register('safetyStock', { valueAsNumber: true })}
                  className="w-full bg-slate-50/50 border border-slate-200/50 hover:bg-slate-50 rounded-[16px] px-4 py-3.5 text-sm focus:bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 outline-none transition-all font-bold text-slate-700"
                />
                {errors.safetyStock && (
                  <p className="text-xs text-rose-500 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.safetyStock.message}
                  </p>
                )}
              </div>
            </div>

            {/* Row 3: Sellable & Displayed checkboxes */}
            <div className="flex flex-col justify-center gap-4 bg-white p-4.5 rounded-[18px] border border-slate-200/60 shadow-sm">
              <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 cursor-pointer hover:text-slate-900 transition-colors">
                <input
                  type="checkbox"
                  {...register('isSellable')}
                  className="w-4.5 h-4.5 rounded-md border-slate-300 text-primary-brand focus:ring-primary-brand/20 transition-all cursor-pointer"
                />
                <span>Cho phép bán (Sellable)</span>
              </label>
              <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 cursor-pointer hover:text-slate-900 transition-colors">
                <input
                  type="checkbox"
                  {...register('isDisplayed')}
                  className="w-4.5 h-4.5 rounded-md border-slate-300 text-primary-brand focus:ring-primary-brand/20 transition-all cursor-pointer"
                />
                <span>Cho hiển thị (Displayed)</span>
              </label>
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete/Unassign Confirmation Modal */}
      <Modal
        isOpen={!!deletingVariant}
        onClose={() => setDeletingVariant(null)}
        title="Xác nhận hủy gán biến thể"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              onClick={() => setDeletingVariant(null)}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
              className="px-5 py-2.5 text-sm font-bold text-white bg-rose-500 hover:bg-rose-600 rounded-xl transition-all shadow-md shadow-rose-500/10"
            >
              {deleteMutation.isPending ? 'Đang gỡ...' : 'Xác nhận gỡ'}
            </button>
          </div>
        }
      >
        <div className="flex items-start gap-3 p-4">
          <div className="p-2 rounded-lg bg-rose-50 text-rose-500 flex-shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-800">
              Gỡ sản phẩm khỏi cửa hàng?
            </h4>
            <p className="text-sm text-slate-500 leading-relaxed">
              Bạn có chắc muốn gỡ bỏ biến thể{' '}
              <span className="font-bold text-slate-700">
                {deletingVariant?.variantName || 'này'}
              </span>{' '}
              khỏi cửa hàng này không? Khách hàng sẽ không thể đặt mua sản phẩm này tại đây nữa.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
