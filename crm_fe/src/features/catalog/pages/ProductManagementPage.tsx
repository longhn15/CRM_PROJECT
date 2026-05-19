import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/common/Modal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  useCreateProduct,
  useActiveCategories,
  useAllBrands,
  useAllUnits,
  useProductSearch,
  useUpdateProduct,
  useDeleteProduct,
  useRestoreProduct,
} from '../../../hooks/useCatalog';
import { CreateProductRequest, Product } from '../../../types/catalog';
import Pagination from '../../../components/common/Pagination';
import { useRef } from 'react';
import toast from 'react-hot-toast';
import { mediaApi } from '../../../services/mediaApi';
import ActionMenu from '../../../components/common/ActionMenu';
import { Eye, Edit2, Trash2, RotateCcw } from 'lucide-react';

// ─── Zod Schema ────────────────────────────────────────────────────────────────
const createProductSchema = z.object({
  code: z
    .string()
    .min(1, 'Mã sản phẩm không được để trống')
    .max(50, 'Mã sản phẩm tối đa 50 ký tự')
    .regex(/^[A-Z0-9_\-]+$/, 'Chỉ được chứa chữ hoa, số, gạch dưới hoặc gạch ngang'),
  name: z
    .string()
    .min(1, 'Tên sản phẩm không được để trống')
    .max(255, 'Tên sản phẩm tối đa 255 ký tự'),
  description: z.string().max(2000, 'Mô tả tối đa 2000 ký tự').optional().or(z.literal('')),
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'DISCONTINUED']).optional(),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  unitId: z.string().optional().or(z.literal('')),
  barcode: z.string().max(100, 'Mã vạch tối đa 100 ký tự').optional().or(z.literal('')),
});

type CreateProductForm = z.infer<typeof createProductSchema>;

// ─── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'ACTIVE', label: 'Hoạt động' },
  { value: 'INACTIVE', label: 'Ngừng hoạt động' },
  { value: 'DISCONTINUED', label: 'Ngừng kinh doanh' },
];

const inputCls = (hasError?: boolean) =>
  `w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none font-medium placeholder:text-slate-300 ${hasError
    ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-4 focus:ring-red-100'
    : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
  }`;

const selectCls = (hasError?: boolean) =>
  `w-full pl-4 pr-10 py-2.5 rounded-xl border text-sm transition-all outline-none font-medium appearance-none ${hasError
    ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-4 focus:ring-red-100'
    : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
  }`;

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-bold text-slate-600 tracking-wide">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && !error && <span className="text-[11px] text-slate-400 font-medium">{hint}</span>}
      {error && <span className="text-[11px] text-red-500 font-bold">{error}</span>}
    </div>
  );
}

// ─── Product Modal ─────────────────────────────────────────────────────────────
interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  mode: 'CREATE' | 'EDIT' | 'VIEW';
}

function ProductModal({ isOpen, onClose, product, mode }: ProductModalProps) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const { data: activeCategories } = useActiveCategories() as {
    data?: Array<{ id: string; name: string }>;
  };
  const { data: activeBrands } = useAllBrands() as {
    data?: Array<{ id: string; name: string; status: string }>;
  };
  const { data: activeUnits } = useAllUnits() as {
    data?: Array<{ id: string; name: string; status: string }>;
  };

  const brands = activeBrands?.filter((b) => b.status === 'ACTIVE') || [];
  const units = activeUnits?.filter((u) => u.status === 'ACTIVE') || [];

  const [mediaList, setMediaList] = useState<{ id: string; url: string; isCover: boolean }[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CreateProductForm>({
    resolver: zodResolver(createProductSchema),
    defaultValues: { status: 'DRAFT' },
  });

  useEffect(() => {
    if (isOpen) {
      if (product && (mode === 'EDIT' || mode === 'VIEW')) {
        reset({
          code: product.code,
          name: product.name,
          description: product.description || '',
          status: product.status as any,
          categoryId: product.categoryId || '',
          brandId: product.brandId || '',
          unitId: product.unitId || '',
          barcode: product.barcode || '',
        });
        if (product.media) {
          setMediaList(
            product.media.map((m, idx) => ({
              id: m.id,
              url: m.url,
              isCover: idx === 0,
            }))
          );
        } else {
          setMediaList([]);
        }
      } else {
        reset({
          code: '',
          name: '',
          description: '',
          status: 'DRAFT',
          categoryId: '',
          brandId: '',
          unitId: '',
          barcode: '',
        });
        setMediaList([]);
      }
    }
  }, [isOpen, product, mode, reset]);

  const mapBackendErrors = (error: any) => {
    const backendErrors: Record<string, string> | undefined =
      error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
    if (backendErrors) {
      Object.entries(backendErrors).forEach(([key, value]) => {
        setError(key as keyof CreateProductForm, { message: value as string });
      });
      return true;
    }
    return false;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (mode === 'VIEW') return;
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (mediaList.length + files.length > 5) {
      toast.error('Chỉ được tải lên tối đa 5 ảnh');
      return;
    }

    setIsUploading(true);
    try {
      const newMedia = [...mediaList];
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`Ảnh ${file.name} vượt quá dung lượng 5MB`);
          continue;
        }
        if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
          toast.error(`Ảnh ${file.name} không đúng định dạng (Chỉ hỗ trợ JPEG, PNG)`);
          continue;
        }

        const response = await mediaApi.uploadFile(file);
        newMedia.push({
          id: response.id,
          url: response.url,
          isCover: newMedia.length === 0,
        });
      }
      setMediaList(newMedia);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      toast.error('Có lỗi xảy ra khi tải ảnh lên');
    } finally {
      setIsUploading(false);
    }
  };

  const setAsCover = (id: string) => {
    if (mode === 'VIEW') return;
    setMediaList((prev) => prev.map((m) => ({ ...m, isCover: m.id === id })));
  };

  const removeMedia = (id: string) => {
    if (mode === 'VIEW') return;
    setMediaList((prev) => {
      const filtered = prev.filter((m) => m.id !== id);
      if (filtered.length > 0 && !filtered.some((m) => m.isCover)) {
        filtered[0].isCover = true;
      }
      return filtered;
    });
  };

  const onSubmit = async (data: CreateProductForm) => {
    if (mode === 'VIEW') return;

    const coverMedia = mediaList.find((m) => m.isCover);
    const otherMedia = mediaList.filter((m) => !m.isCover);
    const orderedMediaIds = [];
    if (coverMedia) orderedMediaIds.push(coverMedia.id);
    otherMedia.forEach((m) => orderedMediaIds.push(m.id));

    const payload: any = {
      name: data.name,
      description: data.description || undefined,
      status: data.status,
      categoryId: data.categoryId || undefined,
      brandId: data.brandId || undefined,
      unitId: data.unitId || undefined,
      barcode: data.barcode || undefined,
      mediaIds: orderedMediaIds,
    };

    try {
      if (mode === 'CREATE') {
        payload.code = data.code;
        await createProduct.mutateAsync(payload);
      } else if (mode === 'EDIT' && product) {
        await updateProduct.mutateAsync({ productId: product.id, data: payload });
      }
      handleClose();
    } catch (error: any) {
      const handled = mapBackendErrors(error);
      if (!handled) {
        setError('root', {
          message: error?.response?.data?.message || `${mode === 'CREATE' ? 'Tạo' : 'Cập nhật'} sản phẩm thất bại`,
        });
      }
    }
  };

  const handleClose = () => {
    reset();
    setMediaList([]);
    onClose();
  };

  const isPending = createProduct.isPending || updateProduct.isPending;
  const isView = mode === 'VIEW';

  const getModalTitle = () => {
    if (isView) return `Chi tiết sản phẩm: ${product?.name}`;
    if (mode === 'EDIT') return `Cập nhật sản phẩm: ${product?.name}`;
    return 'Tạo sản phẩm mới';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={getModalTitle()}
      size="2xl"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            type="button"
            onClick={handleClose}
            className="px-6 py-2.5 text-sm font-bold rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all"
          >
            {isView ? 'Đóng' : 'Hủy'}
          </button>
          {!isView && (
            <button
              type="submit"
              form="product-form"
              disabled={isPending}
              className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">{mode === 'CREATE' ? 'add' : 'save'}</span>
                  {mode === 'CREATE' ? 'Tạo sản phẩm' : 'Lưu thay đổi'}
                </>
              )}
            </button>
          )}
        </div>
      }
    >
      <form
        id="product-form"
        onSubmit={handleSubmit(onSubmit)}
        className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto"
      >
        {errors.root && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {errors.root.message}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">info</span>
            <h3 className="text-sm font-bold text-slate-700">Thông tin cơ bản</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Mã sản phẩm" required error={errors.code?.message}>
              <input
                {...register('code')}
                disabled={mode !== 'CREATE'}
                onChange={(e) => setValue('code', e.target.value.toUpperCase())}
                className={`${inputCls(!!errors.code)} disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200`}
                placeholder="VD: SP-001"
                autoComplete="off"
              />
            </Field>

            <Field label="Trạng thái" error={errors.status?.message}>
              <div className="relative">
                <select {...register('status')} disabled={isView} className={selectCls(!!errors.status)}>
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {!isView && (
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                    expand_more
                  </span>
                )}
              </div>
            </Field>

            <div className="md:col-span-2">
              <Field label="Tên sản phẩm" required error={errors.name?.message}>
                <input
                  {...register('name')}
                  disabled={isView}
                  className={inputCls(!!errors.name)}
                  placeholder="VD: Áo thun Nike Premium"
                />
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="Mô tả" error={errors.description?.message}>
                <textarea
                  {...register('description')}
                  disabled={isView}
                  rows={3}
                  className={`${inputCls(!!errors.description)} resize-none`}
                  placeholder="Mô tả ngắn về sản phẩm..."
                />
              </Field>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">category</span>
            <h3 className="text-sm font-bold text-slate-700">Phân loại</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Danh mục" error={errors.categoryId?.message}>
              <div className="relative">
                <select {...register('categoryId')} disabled={isView} className={selectCls(!!errors.categoryId)}>
                  <option value="">— Chọn danh mục —</option>
                  {(activeCategories ?? []).map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {!isView && (
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                    expand_more
                  </span>
                )}
              </div>
            </Field>

            <Field label="Thương hiệu" error={errors.brandId?.message}>
              <div className="relative">
                <select {...register('brandId')} disabled={isView} className={selectCls(!!errors.brandId)}>
                  <option value="">— Chọn thương hiệu —</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                {!isView && (
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                    expand_more
                  </span>
                )}
              </div>
            </Field>

            <Field label="Đơn vị tính" error={errors.unitId?.message}>
              <div className="relative">
                <select {...register('unitId')} disabled={isView} className={selectCls(!!errors.unitId)}>
                  <option value="">— Chọn đơn vị —</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                {!isView && (
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                    expand_more
                  </span>
                )}
              </div>
            </Field>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">barcode</span>
            <h3 className="text-sm font-bold text-slate-700">Mã vạch</h3>
          </div>

          <Field
            label="Barcode"
            hint={isView ? undefined : 'Để trống để hệ thống tự động tạo theo định dạng "893xxxxxxxxxx"'}
            error={errors.barcode?.message}
          >
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300">
                <span className="material-symbols-outlined text-[18px]">qr_code</span>
              </span>
              <input
                {...register('barcode')}
                disabled={isView}
                className={`${inputCls(!!errors.barcode)} pl-10`}
                placeholder="Để trống để tự động tạo"
              />
            </div>
          </Field>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">image</span>
            <h3 className="text-sm font-bold text-slate-700">Hình ảnh sản phẩm</h3>
          </div>

          <div className="flex flex-wrap gap-4">
            {mediaList.map((media) => (
              <div key={media.id} className="relative w-24 h-24 rounded-xl border border-slate-200 overflow-hidden group">
                <img src={media.url} alt="product" className="w-full h-full object-cover" />
                {media.isCover && (
                  <div className="absolute bottom-0 inset-x-0 bg-blue-500 text-white text-[10px] text-center py-0.5 font-semibold">
                    Ảnh đại diện
                  </div>
                )}

                {!isView && (
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => removeMedia(media.id)}
                      className="text-white hover:text-red-400 p-1"
                      title="Xóa ảnh"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                    {!media.isCover && (
                      <button
                        type="button"
                        onClick={() => setAsCover(media.id)}
                        className="text-white text-[10px] border border-white/50 px-2 py-1 rounded hover:bg-white hover:text-black transition-colors"
                      >
                        Đặt đại diện
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {!isView && mediaList.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-24 h-24 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-500 hover:bg-slate-50 hover:border-primary-brand transition-all disabled:opacity-50"
              >
                {isUploading ? (
                  <span className="w-5 h-5 border-2 border-slate-300 border-t-primary-brand rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[24px]">add</span>
                    <span className="text-[11px] font-semibold">Tải ảnh</span>
                  </>
                )}
              </button>
            )}

            <input
              type="file"
              multiple
              accept="image/jpeg, image/png, image/jpg"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
          </div>
          {!isView && <p className="text-[11px] text-slate-400">Tối đa 5 ảnh - Jpeg, Png, Jpg - Dưới 5MB</p>}
        </div>
      </form>
    </Modal>
  );
}

export default function ProductManagementPage() {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'CREATE' | 'EDIT' | 'VIEW';
    product: Product | null;
  }>({
    isOpen: false,
    mode: 'CREATE',
    product: null,
  });

  const deleteProduct = useDeleteProduct();
  const restoreProduct = useRestoreProduct();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('categoryId') || '');
  const [brandFilter, setBrandFilter] = useState<string>(searchParams.get('brandId') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');

  const { data: productsData, isLoading, isFetching } = useProductSearch({
    page,
    size,
    keyword: appliedSearchTerm,
    status: statusFilter || undefined,
    categoryId: categoryFilter || undefined,
    brandId: brandFilter || undefined,
    includeDeleted: showDeleted,
  });

  const { data: activeCategories } = useActiveCategories() as {
    data?: Array<{ id: string; name: string }>;
  };
  const { data: activeBrands } = useAllBrands() as {
    data?: Array<{ id: string; name: string; status: string }>;
  };

  const brands = activeBrands?.filter((b) => b.status === 'ACTIVE') || [];

  const products = productsData?.content || [];
  const totalPages = productsData?.totalPages || 1;
  const totalElements = productsData?.totalElements || 0;

  // Sync params to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (statusFilter && !showDeleted) params.status = statusFilter;
    if (categoryFilter && !showDeleted) params.categoryId = categoryFilter;
    if (brandFilter && !showDeleted) params.brandId = brandFilter;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, categoryFilter, brandFilter, showDeleted, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearchTerm(searchInput.trim());
      if (page !== 1) setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setCategoryFilter('');
    setBrandFilter('');
    setShowDeleted(false);
    setPage(1);
  };

  const handleOpenCreate = () => {
    setModalState({ isOpen: true, mode: 'CREATE', product: null });
  };

  const handleOpenEdit = (product: Product) => {
    setModalState({ isOpen: true, mode: 'EDIT', product });
  };

  const handleOpenView = (product: Product) => {
    setModalState({ isOpen: true, mode: 'VIEW', product });
  };

  const handleOpenDelete = (product: Product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (product: Product) => {
    setSelectedProduct(product);
    setShowRestoreModal(true);
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    try {
      await deleteProduct.mutateAsync(selectedProduct.id);
      setShowDeleteModal(false);
    } catch (error) {
      // Handled by toast inside hooks
    }
  };

  const handleRestoreProduct = async () => {
    if (!selectedProduct) return;
    try {
      await restoreProduct.mutateAsync(selectedProduct.id);
      setShowRestoreModal(false);
    } catch (error) {
      // Handled by toast inside hooks
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-slate-100 text-slate-500 border border-slate-200';
      case 'ACTIVE': return 'bg-success-brand/10 text-success-brand border border-success-brand/20';
      case 'INACTIVE': return 'bg-amber-100 text-amber-600 border border-amber-200';
      case 'DISCONTINUED': return 'bg-error-brand/10 text-error-brand border border-error-brand/20';
      case 'DELETED': return 'bg-red-100 text-red-600 border border-red-200';
      default: return 'bg-slate-100 text-slate-500 border border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'Nháp';
      case 'ACTIVE': return 'Hoạt động';
      case 'INACTIVE': return 'Ngừng hoạt động';
      case 'DISCONTINUED': return 'Ngừng kinh doanh';
      case 'DELETED': return 'Đã xóa';
      default: return status;
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-surface-container-lowest max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <IamBreadcrumbs
          items={[{ label: 'Catalog', to: '/categories' }]}
          currentLabel="Sản phẩm"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">
              Quản lý sản phẩm
            </h1>
            <p className="text-sm text-on-surface/60 font-body">
              Xem và quản lý tất cả sản phẩm trong hệ thống.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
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
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined">add</span>
              Tạo sản phẩm
            </button>
          </div>
        </div>

        {/* Search and Filters Toolbar */}
        <div className="bg-white rounded-[32px] border border-outline-variant/20 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col p-6 space-y-5 transition-all duration-500">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 w-full group relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300 text-[20px]">
                search
              </span>
              <input
                className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                placeholder="Tìm kiếm sản phẩm theo tên, mã hoặc barcode..."
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button
              onClick={handleReset}
              className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
              title="Đặt lại bộ lọc"
            >
              <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
                restart_alt
              </span>
              <span>Làm mới bộ lọc</span>
            </button>
          </div>

          <div className="h-px bg-outline-variant/5 w-full" />

          {/* Secondary Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                <span className="material-symbols-outlined text-[20px]">category</span>
              </div>
              <select
                className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                disabled={showDeleted}
              >
                <option value="">Tất cả danh mục</option>
                {(activeCategories ?? []).map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            </div>

            {/* Brand Filter */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                <span className="material-symbols-outlined text-[20px]">loyalty</span>
              </div>
              <select
                className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                value={brandFilter}
                onChange={(e) => {
                  setBrandFilter(e.target.value);
                  setPage(1);
                }}
                disabled={showDeleted}
              >
                <option value="">Tất cả thương hiệu</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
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
                className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                disabled={showDeleted}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="DRAFT">Nháp</option>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Ngừng hoạt động</option>
                <option value="DISCONTINUED">Ngừng kinh doanh</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            </div>
          </div>
        </div>

        {/* Table/Listing Card */}
        <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
          {isFetching && (
            <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
              <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
              <span>Đang tải dữ liệu...</span>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center items-center py-24">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary-brand text-[32px]">
                  inventory_2
                </span>
              </div>
              <div className="text-center space-y-1">
                <p className="text-base font-bold text-on-surface">Không tìm thấy sản phẩm nào</p>
                <p className="text-sm text-on-surface/50">
                  Thử thay đổi bộ lọc hoặc tạo sản phẩm mới.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto pb-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Ảnh
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Mã SP
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Tên sản phẩm
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Phân loại
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Mã vạch
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Trạng thái
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-slate-500">
                        Hành động
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((product: Product) => {
                      const coverImage = product.media && product.media.length > 0 ? product.media[0].url : null;
                      return (
                        <tr
                          key={product.id}
                          className="transition-colors hover:bg-primary-brand/[0.02]"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            {coverImage ? (
                              <img
                                src={coverImage}
                                alt={product.name}
                                className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                                <span className="material-symbols-outlined text-[20px]">
                                  image
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-700 whitespace-nowrap">
                            {product.code}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-800">
                                {product.name}
                              </span>
                              <span className="text-xs text-slate-500 line-clamp-1 max-w-sm">
                                {product.description || '—'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-700">
                                {product.category?.name || '—'}
                              </span>
                              <span className="text-xs text-slate-500">
                                {product.brand?.name ? `Hiệu: ${product.brand.name}` : ''}
                                {product.unit?.name ? ` | Đơn vị: ${product.unit.name}` : ''}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-slate-700 whitespace-nowrap">
                            {product.barcode || '—'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(
                                product.status
                              )}`}
                            >
                              {getStatusLabel(product.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            <ActionMenu
                              data={product}
                              actions={(() => {
                                if (product.status === 'DELETED' || !!product.deletedAt) {
                                  return [
                                    {
                                      label: 'Khôi phục sản phẩm',
                                      icon: <RotateCcw className="w-4 h-4" />,
                                      onClick: () => handleOpenRestore(product),
                                      color: 'success',
                                    },
                                  ];
                                }
                                return [
                                  {
                                    label: 'Xem chi tiết',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: () => handleOpenView(product),
                                    color: 'default',
                                  },
                                  {
                                    label: 'Chỉnh sửa sản phẩm',
                                    icon: <Edit2 className="w-4 h-4" />,
                                    onClick: () => handleOpenEdit(product),
                                    color: 'info',
                                  },
                                  {
                                    label: 'Xóa sản phẩm',
                                    icon: <Trash2 className="w-4 h-4" />,
                                    onClick: () => handleOpenDelete(product),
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
            </>
          )}
        </div>
      </div>

      <ProductModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        product={modalState.product}
        mode={modalState.mode}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Xác nhận xóa sản phẩm"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/60 hover:bg-surface-container-low transition-all"
              onClick={() => setShowDeleteModal(false)}
            >
              Hủy
            </button>
            <button
              className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-error-brand shadow-lg shadow-error-brand/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              onClick={handleDeleteProduct}
              disabled={deleteProduct.isPending}
            >
              {deleteProduct.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          </div>
        }
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <p className="text-slate-600 mb-1">
                Bạn có chắc chắn muốn xóa sản phẩm <span className="font-bold text-slate-800">{selectedProduct?.name}</span>?
              </p>
            </div>
          </div>
        </div>
      </Modal>

      {/* Restore Confirmation Modal */}
      <Modal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        title="Xác nhận khôi phục"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/60 hover:bg-surface-container-low transition-all"
              onClick={() => setShowRestoreModal(false)}
            >
              Hủy
            </button>
            <button
              className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-success-brand shadow-lg shadow-success-brand/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              onClick={handleRestoreProduct}
              disabled={restoreProduct.isPending}
            >
              {restoreProduct.isPending ? 'Đang khôi phục...' : 'Khôi phục'}
            </button>
          </div>
        }
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <p className="text-slate-600">
                Bạn có muốn khôi phục sản phẩm <span className="font-bold text-slate-800">{selectedProduct?.name}</span>?
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
