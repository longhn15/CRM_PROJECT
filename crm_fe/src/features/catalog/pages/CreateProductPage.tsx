import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, Trash2, Image, Save, X, AlertCircle } from 'lucide-react';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  useCreateProduct,
  useActiveCategories,
  useAllBrands,
  useAllUnits,
} from '../../../hooks/useCatalog';
import { mediaApi } from '../../../services/mediaApi';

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
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'DISCONTINUED']),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  unitId: z.string().optional().or(z.literal('')),
});

type CreateProductForm = z.infer<typeof createProductSchema>;

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'ACTIVE', label: 'Hoạt động' },
  { value: 'INACTIVE', label: 'Ngừng hoạt động' },
  { value: 'DISCONTINUED', label: 'Ngừng kinh doanh' },
];

const inputCls = (hasError?: boolean) =>
  `w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none font-medium placeholder:text-slate-300 ${
    hasError
      ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-4 focus:ring-red-100'
      : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
  }`;

const selectCls = (hasError?: boolean) =>
  `w-full pl-4 pr-10 py-3 rounded-xl border text-sm transition-all outline-none font-medium appearance-none ${
    hasError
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

export default function CreateProductPage() {
  const navigate = useNavigate();
  const createProduct = useCreateProduct();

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
    setValue,
    setError,
    formState: { errors },
  } = useForm<CreateProductForm>({
    resolver: zodResolver(createProductSchema),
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

  const onSubmit = async (data: CreateProductForm) => {
    const coverMedia = mediaList.find((m) => m.isCover);
    const otherMedia = mediaList.filter((m) => !m.isCover);
    const orderedMediaIds = [];
    if (coverMedia) orderedMediaIds.push(coverMedia.id);
    otherMedia.forEach((m) => orderedMediaIds.push(m.id));

    const payload: any = {
      code: data.code,
      name: data.name,
      description: data.description || undefined,
      status: data.status,
      categoryId: data.categoryId || undefined,
      brandId: data.brandId || undefined,
      unitId: data.unitId || undefined,
      mediaIds: orderedMediaIds,
    };

    try {
      await createProduct.mutateAsync(payload);
      navigate('/products');
    } catch (error: any) {
      const handled = mapBackendErrors(error);
      if (!handled) {
        setError('root', {
          message: error?.response?.data?.message || 'Tạo sản phẩm thất bại. Vui lòng thử lại.',
        });
      }
    }
  };

  const isPending = createProduct.isPending;

  return (
    <div className="flex flex-col h-full bg-surface-container-lowest max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <IamBreadcrumbs
        items={[
          { label: 'Catalog', to: '/products' },
          { label: 'Sản phẩm', to: '/products' },
        ]}
        currentLabel="Tạo sản phẩm"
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
              Tạo sản phẩm mới
            </h1>
            <p className="text-xs sm:text-sm text-on-surface/60 font-body line-clamp-1">
              Điền thông tin và đăng tải ảnh để thêm sản phẩm mới vào danh mục hệ thống.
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
            form="create-product-page-form"
            disabled={isPending}
            className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
          >
            {isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Tạo sản phẩm
              </>
            )}
          </button>
        </div>
      </div>

      <form
        id="create-product-page-form"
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
                <Field label="Mã sản phẩm" required error={errors.code?.message}>
                  <input
                    {...register('code')}
                    onChange={(e) => setValue('code', e.target.value.toUpperCase())}
                    className={inputCls(!!errors.code)}
                    placeholder="VD: SP-001"
                    autoComplete="off"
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
                      placeholder="Nhập mô tả chi tiết về sản phẩm, đặc tính kỹ thuật..."
                    />
                  </Field>
                </div>
              </div>
            </div>

            {/* Card 2: Categorization */}
            <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-primary-brand text-[20px]">category</span>
                <h3 className="text-base font-bold text-slate-800">Phân loại & Thuộc tính</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
                  <li>Chấp nhận định dạng JPEG, PNG, JPG.</li>
                  <li>Dung lượng ảnh tối đa 5MB.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
