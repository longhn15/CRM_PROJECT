import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, Trash2, Image as ImageIcon, Save, AlertCircle, Layers, Sparkles, Eye, RotateCcw } from 'lucide-react';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import Modal from '../../../components/common/Modal';
import ConfirmModal from '../../../components/common/ConfirmModal';
import {
  useUpdateProduct,
  useProductDetail,
  useActiveCategories,
  useAllBrands,
  useAllUnits,
  useCreateProductVariant,
  useUpdateProductVariant,
  useDeleteProductVariant,
  useRestoreProductVariant,
} from '../../../hooks/useCatalog';
import { mediaApi } from '../../../services/mediaApi';
import { ProductVariantGenerator } from '../components/ProductVariantGenerator';
import { Product, ProductAttributeValue } from '../../../types/catalog';

// ─── Zod Schemas ───────────────────────────────────────────────────────────────
const updateProductSchema = z.object({
  code: z.string(), // read-only in UI
  name: z
    .string()
    .min(1, 'Tên sản phẩm không được để trống')
    .max(255, 'Tên sản phẩm tối đa 255 ký tự'),
  description: z.string().max(2000, 'Mô tả tối đa 2000 ký tự').optional().or(z.literal('')),
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'DISCONTINUED']),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  unitId: z.string().optional().or(z.literal('')),
});

type UpdateProductForm = z.infer<typeof updateProductSchema>;

const createVariantSchema = z.object({
  sku: z
    .string()
    .min(1, 'Mã SKU không được để trống')
    .max(100, 'Mã SKU tối đa 100 ký tự'),
  name: z.string().max(255, 'Tên biến thể tối đa 255 ký tự').optional().or(z.literal('')),
  barcode: z.string().max(100, 'Barcode tối đa 100 ký tự').optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

type CreateVariantForm = z.infer<typeof createVariantSchema>;

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'ACTIVE', label: 'Hoạt động' },
  { value: 'INACTIVE', label: 'Ngừng hoạt động' },
  { value: 'DISCONTINUED', label: 'Ngừng kinh doanh' },
];

const inputCls = (hasError?: boolean) =>
  `w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none font-medium placeholder:text-slate-300 ${hasError
    ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-4 focus:ring-red-100'
    : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
  }`;

const selectCls = (hasError?: boolean) =>
  `w-full pl-4 pr-10 py-3 rounded-xl border text-sm transition-all outline-none font-medium appearance-none ${hasError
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
      <label className="text-[12px] font-bold text-slate-600 tracking-wide uppercase">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && !error && <span className="text-[11px] text-slate-400 font-medium">{hint}</span>}
      {error && (
        <span className="text-[11px] text-red-500 font-bold flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </span>
      )}
    </div>
  );
}

// ─── Component: AddVariantModal ────────────────────────────────────────────────
interface AddVariantModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
}

function AddVariantModal({ isOpen, onClose, productId }: AddVariantModalProps) {
  const createVariant = useCreateProductVariant();
  const [mediaList, setMediaList] = useState<{ id: string; url: string }[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateVariantForm>({
    resolver: zodResolver(createVariantSchema),
    defaultValues: { status: 'ACTIVE' },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        sku: '',
        name: '',
        barcode: '',
        status: 'ACTIVE',
      });
      setMediaList([]);
    }
  }, [isOpen, reset]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (mediaList.length + files.length > 5) {
      toast.error('Chỉ được tải lên tối đa 5 ảnh cho biến thể');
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

  const removeMedia = (id: string) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
  };

  const onSubmit = async (data: CreateVariantForm) => {
    const payload = {
      sku: data.sku,
      name: data.name || undefined,
      barcode: data.barcode || undefined,
      status: data.status,
      mediaIds: mediaList.map((m) => m.id),
    };

    try {
      await createVariant.mutateAsync({ productId, data: payload });
      toast.success('Thêm biến thể thành công!');
      onClose();
    } catch (error: any) {
      const backendErrors: Record<string, string> | undefined =
        error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([key, value]) => {
          setError(key as keyof CreateVariantForm, { message: value as string });
        });
      } else {
        setError('root', {
          message: error?.response?.data?.message || 'Thêm biến thể thất bại',
        });
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thêm biến thể sản phẩm lẻ"
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="update-variant-form"
            disabled={createVariant.isPending}
            className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {createVariant.isPending ? 'Đang thêm...' : 'Thêm biến thể'}
          </button>
        </div>
      }
    >
      <form
        id="update-variant-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        {errors.root && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {errors.root.message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Mã SKU" required error={errors.sku?.message}>
            <input
              {...register('sku')}
              className={inputCls(!!errors.sku)}
              placeholder="VD: SKU-SP-RED-XL"
            />
          </Field>

          <Field label="Tên biến thể" error={errors.name?.message}>
            <input
              {...register('name')}
              className={inputCls(!!errors.name)}
              placeholder="VD: Đỏ / Size XL"
            />
          </Field>

          <Field label="Barcode (Mã vạch)" error={errors.barcode?.message}>
            <input
              {...register('barcode')}
              className={inputCls(!!errors.barcode)}
              placeholder="Để trống nếu không có barcode"
            />
          </Field>

          <Field label="Trạng thái" error={errors.status?.message}>
            <div className="relative">
              <select {...register('status')} className={selectCls(!!errors.status)}>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                expand_more
              </span>
            </div>
          </Field>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">image</span>
            <h3 className="text-sm font-bold text-slate-700">Hình ảnh biến thể</h3>
          </div>

          <div className="flex flex-wrap gap-4">
            {mediaList.map((media) => (
              <div key={media.id} className="relative w-20 h-20 rounded-xl border border-slate-200 overflow-hidden group">
                <img src={media.url} alt="variant" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => removeMedia(media.id)}
                    className="text-white hover:text-red-400 p-1"
                    title="Xóa ảnh"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            ))}

            {mediaList.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-20 h-20 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-500 hover:bg-slate-50 hover:border-primary-brand transition-all disabled:opacity-50"
              >
                {isUploading ? (
                  <span className="w-5 h-5 border-2 border-slate-300 border-t-primary-brand rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    <span className="text-[10px] font-semibold">Tải ảnh</span>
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
          <p className="text-[11px] text-slate-400 font-medium">Tối đa 5 ảnh - Jpeg, Png, Jpg dưới 5MB</p>
        </div>
      </form>
    </Modal>
  );
}

// ─── Component: EditVariantModal ───────────────────────────────────────────────
interface EditVariantModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  variant: any | null;
  product: Product | undefined;
}

function EditVariantModal({ isOpen, onClose, productId, variant, product }: EditVariantModalProps) {
  const updateVariant = useUpdateProductVariant();
  const [mediaList, setMediaList] = useState<{ id: string; url: string }[]>([]);
  const [selectedAttributeValueIds, setSelectedAttributeValueIds] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateVariantForm>({
    resolver: zodResolver(createVariantSchema),
    defaultValues: { status: 'ACTIVE' },
  });

  useEffect(() => {
    if (isOpen && variant) {
      reset({
        sku: variant.sku || '',
        name: variant.name || '',
        barcode: variant.barcode || '',
        status: variant.status || 'ACTIVE',
      });
      if (variant.media) {
        setMediaList(variant.media.map((m: any) => ({ id: m.id, url: m.url })));
      } else {
        setMediaList([]);
      }
      if (variant.attributeValues) {
        setSelectedAttributeValueIds(variant.attributeValues.map((av: any) => av.id));
      } else if (variant.attributeValueIds) {
        setSelectedAttributeValueIds(variant.attributeValueIds);
      } else {
        setSelectedAttributeValueIds([]);
      }
    }
  }, [isOpen, variant, reset]);

  const groupedDbAttrs = (product?.attributeValues || []).reduce<Record<string, ProductAttributeValue[]>>((acc, pav) => {
    if (!acc[pav.attributeTypeName]) acc[pav.attributeTypeName] = [];
    acc[pav.attributeTypeName].push(pav);
    return acc;
  }, {});

  const handleAttributeChange = (typeId: string, valueId: string) => {
    setSelectedAttributeValueIds(prev => {
      const currentValues = product?.attributeValues || [];
      const oldValuesToRemove = currentValues.filter(v => v.attributeTypeId === typeId).map(v => v.id);

      const filtered = prev.filter(id => !oldValuesToRemove.includes(id));
      if (valueId) {
        return [...filtered, valueId];
      }
      return filtered;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (mediaList.length + files.length > 5) {
      toast.error('Chỉ được tải lên tối đa 5 ảnh cho biến thể');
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

  const removeMedia = (id: string) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
  };

  const onSubmit = async (data: CreateVariantForm) => {
    if (!variant) return;
    const payload = {
      sku: data.sku,
      name: data.name || undefined,
      barcode: data.barcode || undefined,
      status: data.status,
      mediaIds: mediaList.map((m) => m.id),
      attributeValueIds: selectedAttributeValueIds.length > 0 ? selectedAttributeValueIds : undefined,
    };

    try {
      await updateVariant.mutateAsync({ productId, variantId: variant.id, data: payload });
      onClose();
    } catch (error: any) {
      const backendErrors: Record<string, string> | undefined =
        error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([key, value]) => {
          setError(key as keyof CreateVariantForm, { message: value as string });
        });
      } else {
        setError('root', {
          message: error?.response?.data?.message || 'Cập nhật biến thể thất bại',
        });
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cập nhật biến thể sản phẩm"
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="edit-variant-form"
            disabled={updateVariant.isPending}
            className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {updateVariant.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      }
    >
      <form
        id="edit-variant-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        {errors.root && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {errors.root.message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Mã SKU" required error={errors.sku?.message}>
            <input
              {...register('sku')}
              className={inputCls(!!errors.sku)}
              placeholder="VD: SKU-SP-RED-XL"
            />
          </Field>

          <Field label="Tên biến thể" error={errors.name?.message}>
            <input
              {...register('name')}
              className={inputCls(!!errors.name)}
              placeholder="VD: Đỏ / Size XL"
            />
          </Field>

          <Field label="Barcode (Mã vạch)" error={errors.barcode?.message}>
            <input
              {...register('barcode')}
              className={inputCls(!!errors.barcode)}
              placeholder="Để trống nếu không có barcode"
            />
          </Field>

          <Field label="Trạng thái" error={errors.status?.message}>
            <div className="relative">
              <select {...register('status')} className={selectCls(!!errors.status)}>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                expand_more
              </span>
            </div>
          </Field>
        </div>

        {Object.keys(groupedDbAttrs).length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="material-symbols-outlined text-primary-brand text-[18px]">style</span>
              <h3 className="text-sm font-bold text-slate-700">Thuộc tính biến thể</h3>
            </div>
            <div className="flex flex-wrap gap-1.5 items-center">
              {selectedAttributeValueIds.map((id) => {
                const pav = product?.attributeValues?.find((p) => p.id === id);
                if (!pav) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-full bg-primary-brand/10 border border-primary-brand/20 text-xs font-semibold text-primary-brand"
                  >
                    <span className="text-primary-brand/60">{pav.attributeTypeName}:</span>
                    {pav.value}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedAttributeValueIds((prev) => prev.filter((v) => v !== id))
                      }
                      className="ml-0.5 text-primary-brand/40 hover:text-red-500 text-base leading-none"
                    >
                      &times;
                    </button>
                  </span>
                );
              })}
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    const pav = product?.attributeValues?.find((p) => p.id === e.target.value);
                    if (pav) {
                      setSelectedAttributeValueIds((prev) => {
                        const withoutSameType = prev.filter((id) => {
                          const existingPav = product?.attributeValues?.find((p) => p.id === id);
                          return existingPav?.attributeTypeId !== pav.attributeTypeId;
                        });
                        return [...withoutSameType, pav.id];
                      });
                    }
                  }
                }}
                className="h-8 pl-3 pr-6 rounded-full border border-dashed border-slate-300 text-xs font-medium text-slate-500 bg-white hover:border-primary-brand focus:outline-none cursor-pointer"
              >
                <option value="">+ Thêm thuộc tính</option>
                {Object.entries(groupedDbAttrs).map(([typeName, pavs]) => {
                  const availablePavs = pavs.filter(
                    (pav) =>
                      !selectedAttributeValueIds.some((id) => {
                        const existingPav = product?.attributeValues?.find((p) => p.id === id);
                        return existingPav?.attributeTypeId === pav.attributeTypeId;
                      })
                  );
                  if (availablePavs.length === 0) return null;
                  return (
                    <optgroup key={typeName} label={typeName}>
                      {availablePavs.map((pav) => (
                        <option key={pav.id} value={pav.id}>
                          {pav.value}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">image</span>
            <h3 className="text-sm font-bold text-slate-700">Hình ảnh biến thể</h3>
          </div>

          <div className="flex flex-wrap gap-4">
            {mediaList.map((media) => (
              <div key={media.id} className="relative w-20 h-20 rounded-xl border border-slate-200 overflow-hidden group">
                <img src={media.url} alt="variant" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => removeMedia(media.id)}
                    className="text-white hover:text-red-400 p-1"
                    title="Xóa ảnh"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            ))}

            {mediaList.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-20 h-20 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-500 hover:bg-slate-50 hover:border-primary-brand transition-all disabled:opacity-50"
              >
                {isUploading ? (
                  <span className="w-5 h-5 border-2 border-slate-300 border-t-primary-brand rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    <span className="text-[10px] font-semibold">Tải ảnh</span>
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
          <p className="text-[11px] text-slate-400 font-medium">Tối đa 5 ảnh - Jpeg, Png, Jpg dưới 5MB</p>
        </div>
      </form>
    </Modal>
  );
}

// ─── Component: UpdateProductPage ─────────────────────────────────────────────
export default function UpdateProductPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: product, isLoading: isProductLoading } = useProductDetail(id || '', !!id);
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

  const [isAddingVariant, setIsAddingVariant] = useState(false);
  const [editingVariant, setEditingVariant] = useState<any>(null);
  const [isGeneratingVariants, setIsGeneratingVariants] = useState(false);
  const [showDeletedVariants, setShowDeletedVariants] = useState(false);
  const [deletingVariantId, setDeletingVariantId] = useState<string | null>(null);
  const [restoringVariantId, setRestoringVariantId] = useState<string | null>(null);
  const [confirmDeleteVariant, setConfirmDeleteVariant] = useState<any | null>(null);
  const [confirmRestoreVariant, setConfirmRestoreVariant] = useState<any | null>(null);

  const deleteVariant = useDeleteProductVariant();
  const restoreVariant = useRestoreProductVariant();

  const handleDeleteVariant = async (variantId: string) => {
    if (!id) return;
    setDeletingVariantId(variantId);
    try {
      await deleteVariant.mutateAsync({ variantId, productId: id });
      setConfirmDeleteVariant(null);
    } catch (error) {
      // Handled by hook
    } finally {
      setDeletingVariantId(null);
    }
  };

  const handleRestoreVariant = async (variantId: string) => {
    if (!id) return;
    setRestoringVariantId(variantId);
    try {
      await restoreVariant.mutateAsync({ variantId, productId: id });
      setConfirmRestoreVariant(null);
    } catch (error) {
      // Handled by hook
    } finally {
      setRestoringVariantId(null);
    }
  };

  const renderDefaultBadge = (isDefault: boolean) => {
    if (isDefault) {
      return (
        <span className="whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[9px] font-black uppercase bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
          Mặc định
        </span>
      );
    }
    return <span className="text-slate-400">—</span>;
  };

  const renderVariantStatusBadge = (status: string, isDeleted: boolean) => {
    if (isDeleted) {
      return (
        <span className="whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wide border shadow-sm bg-red-50 text-red-500 border-red-200">
          Đã xóa
        </span>
      );
    }

    if (status === 'ACTIVE') {
      return (
        <span className="whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wide border shadow-sm bg-green-50 text-green-600 border-green-100">
          Hoạt động
        </span>
      );
    }

    return (
      <span className="whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wide border shadow-sm bg-slate-100 text-slate-500 border-slate-200">
        Không hoạt động
      </span>
    );
  };

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<UpdateProductForm>({
    resolver: zodResolver(updateProductSchema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
      status: 'DRAFT',
      categoryId: '',
      brandId: '',
      unitId: '',
    },
  });

  // Sync loaded product data into form
  useEffect(() => {
    if (product) {
      reset({
        code: product.code,
        name: product.name,
        description: product.description || '',
        status: product.status as any,
        categoryId: product.categoryId || '',
        brandId: product.brandId || '',
        unitId: product.unitId || '',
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
    }
  }, [product, reset]);

  const mapBackendErrors = (error: any) => {
    const backendErrors: Record<string, string> | undefined =
      error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
    if (backendErrors) {
      Object.entries(backendErrors).forEach(([key, value]) => {
        setError(key as keyof UpdateProductForm, { message: value as string });
      });
      return true;
    }
    return false;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setMediaList((prev) => prev.map((m) => ({ ...m, isCover: m.id === id })));
  };

  const removeMedia = (id: string) => {
    setMediaList((prev) => {
      const filtered = prev.filter((m) => m.id !== id);
      if (filtered.length > 0 && !filtered.some((m) => m.isCover)) {
        filtered[0].isCover = true;
      }
      return filtered;
    });
  };

  const onSubmit = async (data: UpdateProductForm) => {
    if (!id) return;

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
      mediaIds: orderedMediaIds,
    };

    try {
      await updateProduct.mutateAsync({ productId: id, data: payload });
      navigate('/products');
    } catch (error: any) {
      const handled = mapBackendErrors(error);
      if (!handled) {
        setError('root', {
          message: error?.response?.data?.message || 'Cập nhật sản phẩm thất bại. Vui lòng thử lại.',
        });
      }
    }
  };

  if (isProductLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 max-w-[1400px] mx-auto w-full px-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-primary-brand"></div>
        <p className="text-sm text-slate-500 font-bold tracking-wide uppercase">Đang tải dữ liệu sản phẩm...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4 max-w-[1400px] mx-auto w-full px-4">
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold text-slate-800">Không tìm thấy sản phẩm</h2>
          <p className="text-sm text-slate-500">Sản phẩm này không tồn tại hoặc đã bị xóa khỏi hệ thống.</p>
        </div>
        <button
          onClick={() => navigate('/products')}
          className="px-5 py-2 text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface-container-lowest max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <IamBreadcrumbs
        items={[
          { label: 'Catalog', to: '/products' },
          { label: 'Sản phẩm', to: '/products' },
        ]}
        currentLabel={`Cập nhật: ${product.name}`}
      />

      {/* Header section — responsive grid */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] md:items-center gap-4 pb-2">
        {/* Left: back button + title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('/products')}
            className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-primary-brand hover:border-primary-brand hover:bg-primary-brand/5 transition-all shadow-sm active:scale-95 duration-200"
            title="Quay lại"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="space-y-0.5 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-on-surface font-display truncate">
              Chỉnh sửa: {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-on-surface/60 font-body line-clamp-1">
              Chỉnh sửa thông tin, tải thêm hình ảnh, quản lý các thuộc tính và biến thể của sản phẩm.
            </p>
          </div>
        </div>

        {/* Right: action buttons */}
        <div className="flex items-center gap-3 justify-end">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="px-5 py-2.5 text-sm font-bold rounded-xl text-slate-600 hover:text-red-500 hover:bg-red-50 transition-all border border-slate-200 bg-white whitespace-nowrap"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form="update-product-page-form"
            disabled={updateProduct.isPending}
            className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
          >
            {updateProduct.isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Lưu thay đổi
              </>
            )}
          </button>
        </div>
      </div>

      <form
        id="update-product-page-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        {errors.root && (
          <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-600 shadow-sm animate-shake">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold">{errors.root.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Card (Left Column) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card 1: Basic Info */}
            <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-primary-brand text-[20px]">info</span>
                <h3 className="text-base font-bold text-slate-800">Thông tin cơ bản</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Mã sản phẩm" required hint="Mã sản phẩm không được thay đổi sau khi tạo">
                  <input
                    {...register('code')}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border text-sm font-semibold border-slate-200 bg-slate-50 text-slate-500 outline-none select-none"
                  />
                </Field>

                <div className="hidden md:block" />

                <div className="md:col-span-2">
                  <Field label="Tên sản phẩm" required error={errors.name?.message}>
                    <input
                      {...register('name')}
                      className={inputCls(!!errors.name)}
                      placeholder="VD: Áo thun Nike Premium"
                    />
                  </Field>
                </div>

                <div className="md:col-span-2">
                  <Field label="Mô tả chi tiết" error={errors.description?.message}>
                    <textarea
                      {...register('description')}
                      rows={5}
                      className={`${inputCls(!!errors.description)} resize-none`}
                      placeholder="Nhập mô tả chi tiết về sản phẩm..."
                    />
                  </Field>
                </div>
              </div>
            </div>

            {/* Card 2: Categorization */}
            <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-primary-brand text-[20px]">category</span>
                <h3 className="text-base font-bold text-slate-800">Phân loại &amp; Thuộc tính</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <Field label="Danh mục sản phẩm" error={errors.categoryId?.message}>
                  <div className="relative">
                    <select {...register('categoryId')} className={selectCls(!!errors.categoryId)}>
                      <option value="">— Chọn danh mục —</option>
                      {(activeCategories ?? []).map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                      expand_more
                    </span>
                  </div>
                </Field>

                <Field label="Thương hiệu" error={errors.brandId?.message}>
                  <div className="relative">
                    <select {...register('brandId')} className={selectCls(!!errors.brandId)}>
                      <option value="">— Chọn thương hiệu —</option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                      expand_more
                    </span>
                  </div>
                </Field>

                <Field label="Đơn vị tính" error={errors.unitId?.message}>
                  <div className="relative">
                    <select {...register('unitId')} className={selectCls(!!errors.unitId)}>
                      <option value="">— Chọn đơn vị tính —</option>
                      {units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                      expand_more
                    </span>
                  </div>
                </Field>
              </div>
            </div>
          </div>

          {/* Right Column (Status & Media) */}
          <div className="space-y-6">
            {/* Card 3: Status & Visibility */}
            <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.03)] p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-primary-brand text-[20px]">settings</span>
                <h3 className="text-base font-bold text-slate-800">Trạng thái phát hành</h3>
              </div>

              <Field label="Trạng thái sản phẩm" error={errors.status?.message}>
                <div className="relative">
                  <select {...register('status')} className={selectCls(!!errors.status)}>
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[20px]">
                    expand_more
                  </span>
                </div>
              </Field>
            </div>

            {/* Card 4: Media Uploader */}
            <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.03)] p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-primary-brand text-[20px]">image</span>
                <h3 className="text-base font-bold text-slate-800">Hình ảnh sản phẩm</h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {mediaList.map((media) => (
                  <div key={media.id} className="relative aspect-square rounded-2xl border border-slate-200 overflow-hidden group shadow-sm bg-slate-50">
                    <img src={media.url} alt="product" className="w-full h-full object-cover" />
                    {media.isCover && (
                      <div className="absolute bottom-0 inset-x-0 bg-blue-600 text-white text-[10px] text-center py-1 font-bold shadow-md">
                        Ảnh đại diện
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeMedia(media.id)}
                        className="text-white hover:text-red-400 p-1.5 bg-black/40 hover:bg-black/60 rounded-full transition-all active:scale-90"
                        title="Xóa ảnh"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {!media.isCover && (
                        <button
                          type="button"
                          onClick={() => setAsCover(media.id)}
                          className="text-white text-[10px] bg-primary-brand px-2.5 py-1 rounded-lg hover:opacity-90 transition-all font-bold"
                        >
                          Đặt đại diện
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {mediaList.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="aspect-square rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:bg-slate-50 hover:border-primary-brand hover:text-primary-brand transition-all disabled:opacity-50 shadow-sm"
                  >
                    {isUploading ? (
                      <span className="w-6 h-6 border-2 border-slate-300 border-t-primary-brand rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-6 h-6" />
                        <span className="text-[11px] font-bold">Thêm hình ảnh</span>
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

              <div className="text-[11px] text-slate-400 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="font-semibold text-slate-500">Quy định tải ảnh:</p>
                <ul className="list-disc pl-3.5 space-y-0.5">
                  <li>Tối đa 5 ảnh cho mỗi sản phẩm.</li>
                  <li>Dung lượng ảnh tối đa 5MB.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Full-width Section: Variants Management */}
      <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-start md:items-center gap-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-primary-brand text-[20px]">layers</span>
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-base font-bold text-slate-800">Danh sách biến thể sản phẩm</h3>
              <p className="text-xs text-slate-500 truncate">
                Sản phẩm hiện đang có{' '}
                <span className="font-bold text-slate-700">
                  {product.variants?.filter((v: any) => v.status !== 'DELETED' && !v.deletedAt).length || 0}
                </span>{' '}biến thể hoạt động
                {product.variants?.some((v: any) => v.status === 'DELETED' || v.deletedAt) && (
                  <span className="ml-1 text-red-400 font-semibold">
                    • {product.variants.filter((v: any) => v.status === 'DELETED' || v.deletedAt).length} đã xóa
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 justify-start md:justify-end">
            {/* Trash bin toggle button */}
            <button
              type="button"
              onClick={() => setShowDeletedVariants((prev) => !prev)}
              title={showDeletedVariants ? 'Ẩn biến thể đã xóa' : 'Xem biến thể đã xóa'}
              className={`p-2 rounded-xl border transition-all ${showDeletedVariants
                ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100'
                : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200 hover:text-slate-600'
                }`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsGeneratingVariants(true)}
              className="px-4 py-2 text-xs font-black rounded-xl text-primary-brand bg-primary-brand/10 hover:bg-primary-brand/20 transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              Tạo hàng loạt
            </button>
          </div>
        </div>

        {/* Deleted variants notice banner */}
        {showDeletedVariants && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
            <Trash2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="font-semibold">Đang hiển thị biến thể đã xóa — Bạn có thể khôi phục chúng.</span>
          </div>
        )}

        {(() => {
          const activeVariants = (product.variants || []).filter((v: any) => v.status !== 'DELETED' && !v.deletedAt);
          const deletedVariants = (product.variants || []).filter((v: any) => v.status === 'DELETED' || v.deletedAt);
          const displayVariants = showDeletedVariants ? deletedVariants : activeVariants;

          if (displayVariants.length === 0) {
            return (
              <div className="py-12 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-3">
                {showDeletedVariants ? (
                  <>
                    <Trash2 className="w-10 h-10 text-red-200" />
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-500">Không có biến thể nào trong thùng rác</p>
                      <p className="text-[11px] text-slate-400">Các biến thể đã xóa sẽ xuất hiện ở đây.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <Layers className="w-10 h-10 text-slate-300" />
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-500">Chưa có biến thể nào</p>
                      <p className="text-[11px] text-slate-400">Nhấn nút "Tạo hàng loạt" để tạo tự động.</p>
                    </div>
                  </>
                )}
              </div>
            );
          }

          return (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b ${showDeletedVariants ? 'bg-red-50/50 border-red-100' : 'bg-slate-50/70 border-slate-200'}`}>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500">Ảnh</th>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500">Tên biến thể</th>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500">Mã SKU</th>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500">Mã vạch (Barcode)</th>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500">Mặc định</th>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500">Trạng thái</th>
                      <th className="px-5 py-3.5 text-[11px] font-bold tracking-widest uppercase text-slate-500 text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayVariants.map((v: any) => {
                      const isDeleted = v.status === 'DELETED' || !!v.deletedAt;
                      const variantCover = v.media && v.media.length > 0 ? v.media[0].url : null;
                      const isDeletingThis = deletingVariantId === v.id;
                      const isRestoringThis = restoringVariantId === v.id;

                      return (
                        <tr
                          key={v.id}
                          className={`text-xs transition-colors ${isDeleted
                            ? 'bg-red-50/40 hover:bg-red-50/70 opacity-75'
                            : 'hover:bg-slate-50/30'
                            }`}
                        >
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            {variantCover ? (
                              <img
                                src={variantCover}
                                alt={v.sku}
                                className={`w-10 h-10 rounded-xl object-cover border ${isDeleted ? 'border-red-200 grayscale opacity-60' : 'border-slate-200'
                                  }`}
                              />
                            ) : (
                              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${isDeleted ? 'bg-red-50 border-red-200 text-red-300' : 'bg-slate-50 border-slate-200 text-slate-400'
                                }`}>
                                <ImageIcon className="w-5 h-5" />
                              </div>
                            )}
                          </td>
                          <td className={`px-5 py-3.5 font-bold ${isDeleted ? 'text-slate-400 line-through' : 'text-slate-800'
                            }`}>
                            {v.name || '—'}
                          </td>
                          <td className={`px-5 py-3.5 font-semibold ${isDeleted ? 'text-slate-400 line-through' : 'text-slate-600'
                            }`}>
                            {v.sku}
                          </td>
                          <td className={`px-5 py-3.5 font-medium ${isDeleted ? 'text-slate-400' : 'text-slate-600'
                            }`}>
                            {v.barcode || '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            {renderDefaultBadge(v.isDefault)}
                          </td>
                          <td className="px-5 py-3.5">
                            {renderVariantStatusBadge(v.status, isDeleted)}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              {isDeleted ? (
                                /* Restore button */
                                <button
                                  type="button"
                                  onClick={() => setConfirmRestoreVariant(v)}
                                  disabled={isRestoringThis}
                                  title="Khôi phục biến thể"
                                  className="p-1.5 text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all disabled:opacity-50"
                                >
                                  {isRestoringThis ? (
                                    <span className="w-4 h-4 border-2 border-emerald-300 border-t-emerald-500 rounded-full animate-spin block" />
                                  ) : (
                                    <RotateCcw className="w-4 h-4" />
                                  )}
                                </button>
                              ) : (
                                <>
                                  {/* Edit button */}
                                  <button
                                    type="button"
                                    onClick={() => setEditingVariant(v)}
                                    className="p-1.5 text-slate-400 hover:text-primary-brand hover:bg-primary-brand/10 rounded-lg transition-all"
                                    title="Chỉnh sửa biến thể"
                                  >
                                    <span className="material-symbols-outlined text-[18px]">edit</span>
                                  </button>
                                  {/* Delete button */}
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteVariant(v)}
                                    disabled={isDeletingThis}
                                    title="Xóa biến thể"
                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                                  >
                                    {isDeletingThis ? (
                                      <span className="w-4 h-4 border-2 border-red-200 border-t-red-400 rounded-full animate-spin block" />
                                    ) : (
                                      <Trash2 className="w-4 h-4" />
                                    )}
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
            </div>
          );
        })()}
      </div>

      {/* Add Variant Modal */}
      <AddVariantModal
        isOpen={isAddingVariant}
        onClose={() => setIsAddingVariant(false)}
        productId={id || ''}
      />

      {/* Edit Variant Modal */}
      <EditVariantModal
        isOpen={!!editingVariant}
        onClose={() => setEditingVariant(null)}
        productId={id || ''}
        variant={editingVariant}
        product={product}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!confirmDeleteVariant}
        onClose={() => !deleteVariant.isPending && setConfirmDeleteVariant(null)}
        onConfirm={() => confirmDeleteVariant && handleDeleteVariant(confirmDeleteVariant.id)}
        title="Xác nhận xóa biến thể"
        description={`Bạn có chắc chắn muốn xóa biến thể này?\n\nSKU: ${confirmDeleteVariant?.sku || 'N/A'}\nTên: ${confirmDeleteVariant?.name || '—'}\n\nBiến thể này sẽ được chuyển vào thùng rác và tạm ngưng hoạt động. Bạn vẫn có thể khôi phục lại khi cần.`}
        confirmLabel={deleteVariant.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
        variant="danger"
        isLoading={deleteVariant.isPending}
      />

      {/* Confirm Restore Modal */}
      <ConfirmModal
        isOpen={!!confirmRestoreVariant}
        onClose={() => !restoreVariant.isPending && setConfirmRestoreVariant(null)}
        onConfirm={() => confirmRestoreVariant && handleRestoreVariant(confirmRestoreVariant.id)}
        title="Xác nhận khôi phục biến thể"
        description={`Khôi phục hoạt động cho biến thể này?\n\nSKU: ${confirmRestoreVariant?.sku || 'N/A'}\nTên: ${confirmRestoreVariant?.name || '—'}\n\nBiến thể này sẽ được khôi phục về trạng thái hoạt động ban đầu và hiển thị lại trong danh sách sản phẩm.`}
        confirmLabel={restoreVariant.isPending ? 'Đang khôi phục...' : 'Khôi phục'}
        variant="success"
        isLoading={restoreVariant.isPending}
      />

      {/* Bulk Variants Generator Modal */}
      <Modal
        isOpen={isGeneratingVariants}
        onClose={() => setIsGeneratingVariants(false)}
        title="Tạo biến thể hàng loạt"
        size="3xl"
      >
        <div className="p-6 bg-slate-50/50">
          <ProductVariantGenerator
            product={product}
            onSuccess={() => setIsGeneratingVariants(false)}
            onCancel={() => setIsGeneratingVariants(false)}
          />
        </div>
      </Modal>
    </div>
  );
}
