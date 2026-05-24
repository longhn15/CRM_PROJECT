import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/common/Modal';
import { mediaApi } from '../../../services/mediaApi';
import { useCreateProduct, useUpdateProduct, useActiveCategories, useAllBrands, useAllUnits } from '../../../hooks/useCatalog';
import { CreateProductRequest, Product } from '../../../types/catalog';
import toast from 'react-hot-toast';

const schema = z.object({
  code: z.string().min(1).max(50).optional(),
  name: z.string().min(1).max(255),
  description: z.string().max(2000).optional().or(z.literal('')),
  status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'DISCONTINUED']).optional(),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  unitId: z.string().optional().or(z.literal('')),
  barcode: z.string().max(100).optional().or(z.literal('')),
  sellingPrice: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Giá không hợp lệ').optional(),
  costPrice: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Giá không hợp lệ').optional(),
  stockQuantity: z.number().int().min(0).optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProductForm({ isOpen, onClose, product, mode }: { isOpen: boolean; onClose: () => void; product?: Product | null; mode: 'CREATE' | 'EDIT' | 'VIEW' }) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const { data: activeCategories } = useActiveCategories() as any;
  const { data: activeBrands } = useAllBrands() as any;
  const { data: activeUnits } = useAllUnits() as any;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const { register, handleSubmit, reset, setError, setValue, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { status: 'DRAFT', stockQuantity: 0 } });

  useEffect(() => {
    if (!isOpen) return;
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
        sellingPrice: product.sellingPrice || undefined,
        costPrice: product.costPrice || undefined,
        stockQuantity: product.stockQuantity ?? 0,
      });
      setMediaList(product.media || []);
    } else {
      reset({ code: '', name: '', description: '', status: 'DRAFT', categoryId: '', brandId: '', unitId: '', barcode: '', sellingPrice: undefined, costPrice: undefined, stockQuantity: 0 });
      setMediaList([]);
    }
  }, [isOpen, product, mode, reset]);

  const mapBackendErrors = (error: any) => {
    const backendErrors: Record<string, string> | undefined = error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
    if (backendErrors) {
      Object.entries(backendErrors).forEach(([key, value]) => {
        setError(key as any, { message: value as string });
      });
      return true;
    }
    return false;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (mode === 'VIEW') return;
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setIsUploading(true);
    try {
      const newMedia = [...mediaList];
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) { toast.error('Ảnh vượt 5MB'); continue; }
        const r = await mediaApi.uploadFile(file);
        newMedia.push({ id: r.id, url: r.url, isCover: newMedia.length === 0 });
      }
      setMediaList(newMedia);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      toast.error('Lỗi upload');
    } finally { setIsUploading(false); }
  };

  const onSubmit = async (data: FormData) => {
    if (mode === 'VIEW') return;
    const orderedMediaIds = mediaList.map(m => m.id);
    const payload: CreateProductRequest = {
      code: data.code || '',
      name: data.name,
      description: data.description || undefined,
      status: data.status as any,
      categoryId: data.categoryId || undefined,
      brandId: data.brandId || undefined,
      unitId: data.unitId || undefined,
      barcode: data.barcode || undefined,
      mediaIds: orderedMediaIds,
      sellingPrice: data.sellingPrice,
      costPrice: data.costPrice,
      stockQuantity: data.stockQuantity,
    };

    try {
      if (mode === 'CREATE') {
        await createProduct.mutateAsync(payload);
      } else if (mode === 'EDIT' && product) {
        await updateProduct.mutateAsync({ productId: product.id, data: payload as any });
      }
      onClose();
    } catch (error: any) {
      const handled = mapBackendErrors(error);
      if (!handled) {
        setError('name' as any, { message: error?.response?.data?.message || 'Lỗi' });
      }
    }
  };

  const isView = mode === 'VIEW';
  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isView ? `Chi tiết: ${product?.name}` : mode === 'CREATE' ? 'Tạo sản phẩm' : `Cập nhật: ${product?.name}`} size="2xl" footer={
      <div className="flex items-center justify-end gap-3 w-full">
        <button type="button" onClick={onClose} className="px-6 py-2.5 text-sm font-bold rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all">{isView ? 'Đóng' : 'Hủy'}</button>
        {!isView && <button type="submit" form="product-form" disabled={isPending} className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand">{isPending ? 'Đang xử lý...' : mode === 'CREATE' ? 'Tạo sản phẩm' : 'Lưu thay đổi'}</button>}
      </div>
    }>
      <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[12px] font-bold">Mã sản phẩm</label>
            <input {...register('code')} disabled={mode !== 'CREATE'} className="w-full px-4 py-2.5 rounded-xl border" />
          </div>
          <div>
            <label className="text-[12px] font-bold">Trạng thái</label>
            <select {...register('status')} disabled={isView} className="w-full px-4 py-2.5 rounded-xl border">
              <option value="DRAFT">Nháp</option>
              <option value="ACTIVE">Hoạt động</option>
              <option value="INACTIVE">Ngừng hoạt động</option>
              <option value="DISCONTINUED">Ngừng kinh doanh</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-[12px] font-bold">Tên sản phẩm</label>
            <input {...register('name')} disabled={isView} className="w-full px-4 py-2.5 rounded-xl border" />
            {errors.name && <div className="text-red-500 text-sm">{errors.name.message}</div>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[12px] font-bold">Giá bán</label>
            <input {...register('sellingPrice')} disabled={isView} className="w-full px-4 py-2.5 rounded-xl border" placeholder="0.00" />
            {errors.sellingPrice && <div className="text-red-500 text-sm">{errors.sellingPrice.message}</div>}
          </div>
          <div>
            <label className="text-[12px] font-bold">Giá vốn</label>
            <input {...register('costPrice')} disabled={isView} className="w-full px-4 py-2.5 rounded-xl border" placeholder="0.00" />
            {errors.costPrice && <div className="text-red-500 text-sm">{errors.costPrice.message}</div>}
          </div>
          <div>
            <label className="text-[12px] font-bold">Tồn kho</label>
            <input type="number" {...register('stockQuantity', { valueAsNumber: true })} disabled={isView} className="w-full px-4 py-2.5 rounded-xl border" />
            {errors.stockQuantity && <div className="text-red-500 text-sm">{errors.stockQuantity.message}</div>}
          </div>
        </div>

        <div>
          <label className="text-[12px] font-bold">Mô tả</label>
          <textarea {...register('description')} disabled={isView} rows={3} className="w-full px-4 py-2.5 rounded-xl border" />
        </div>

        <div>
          <label className="text-[12px] font-bold">Hình ảnh</label>
          <div className="flex gap-4 mt-2">
            {mediaList.map(m => (
              <img key={m.id} src={m.url} alt="media" className="w-20 h-20 object-cover rounded" />
            ))}
            {!isView && (
              <>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 rounded border">Tải ảnh</button>
                <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
              </>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
