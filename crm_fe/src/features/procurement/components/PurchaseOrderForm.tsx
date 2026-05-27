import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import {
  Building,
  Calendar,
  ShoppingBag,
  Plus,
  AlertCircle,
  Trash2,
  Calculator,
  Search,
} from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { PurchaseOrder } from '../../../types/procurement';
import { useProductVariantSearch } from '../../../hooks/useCatalog';

// Validation Schema
const itemSchema = z.object({
  variantId: z.string().min(1, 'Vui lòng chọn biến thể'),
  variantName: z.string(),
  sku: z.string(),
  orderedQty: z.number().min(1, 'Số lượng tối thiểu là 1'),
  unitName: z.string().optional().nullable(),
  unitCost: z.number().min(0, 'Giá vốn không thể âm'),
  discountRate: z.number().min(0).max(100),
  taxRate: z.number().min(0).max(100),
});

const poSchema = z.object({
  code: z.string().max(50, 'Mã không quá 50 ký tự').optional().or(z.literal('')),
  supplierId: z.string().min(1, 'Vui lòng chọn nhà cung cấp'),
  storeId: z.string().min(1, 'Vui lòng chọn cửa hàng nhận'),
  orderDate: z.string().min(1, 'Vui lòng chọn ngày đặt'),
  expectedDeliveryDate: z.string().optional().or(z.literal('')),
  paymentTermDays: z.number().min(0, 'Hạn thanh toán không thể âm'),
  shippingFee: z.number().min(0, 'Phí vận chuyển không thể âm'),
  discountAmount: z.number().min(0, 'Chiết khấu không thể âm'),
  note: z.string().optional().or(z.literal('')),
  items: z.array(itemSchema).min(1, 'Đơn nhập hàng phải có ít nhất 1 sản phẩm'),
});

type FormValues = z.infer<typeof poSchema>;

interface PurchaseOrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  purchaseOrder: PurchaseOrder | null;
  onSubmit: (data: FormValues) => Promise<void>;
  storesList: any[] | undefined;
  suppliersList: any | undefined;
}

export default function PurchaseOrderForm({
  isOpen,
  onClose,
  mode,
  purchaseOrder,
  onSubmit,
  storesList,
  suppliersList,
}: PurchaseOrderFormProps) {
  // Catalog item selector state inside form
  const [isItemSelectOpen, setIsItemSelectOpen] = useState(false);
  const [productKeyword, setProductKeyword] = useState('');
  
  const { data: variantsPage } = useProductVariantSearch({
    keyword: productKeyword || undefined,
    page: 1,
    size: 20
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(poSchema),
    defaultValues: {
      code: '',
      supplierId: '',
      storeId: '',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: '',
      paymentTermDays: 30,
      shippingFee: 0,
      discountAmount: 0,
      note: '',
      items: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items'
  });

  const watchedItems = watch('items') || [];
  const watchedShippingFee = watch('shippingFee') || 0;
  const watchedDiscountAmount = watch('discountAmount') || 0;

  // Initialize/reset form state on opening
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && purchaseOrder) {
        reset({
          code: purchaseOrder.code,
          supplierId: purchaseOrder.supplierId,
          storeId: purchaseOrder.storeId,
          orderDate: purchaseOrder.orderDate,
          expectedDeliveryDate: purchaseOrder.expectedDeliveryDate || '',
          paymentTermDays: purchaseOrder.paymentTermDays,
          shippingFee: purchaseOrder.shippingFee,
          discountAmount: purchaseOrder.discountAmount - purchaseOrder.items.reduce((acc, it) => acc + it.discountAmount, 0),
          note: purchaseOrder.note || '',
          items: purchaseOrder.items.map(it => ({
            variantId: it.variantId,
            variantName: it.variantNameSnapshot,
            sku: it.skuSnapshot,
            unitName: it.unitName || 'cái',
            orderedQty: it.orderedQty,
            unitCost: it.unitCost,
            discountRate: it.discountRate,
            taxRate: it.taxRate,
          }))
        });
      } else {
        reset({
          code: '',
          supplierId: '',
          storeId: '',
          orderDate: new Date().toISOString().split('T')[0],
          expectedDeliveryDate: '',
          paymentTermDays: 30,
          shippingFee: 0,
          discountAmount: 0,
          note: '',
          items: [],
        });
      }
    }
  }, [isOpen, mode, purchaseOrder, reset]);

  // Real-time invoice calculations
  const calculateTotals = () => {
    let subtotal = 0;
    let itemsDiscount = 0;
    let tax = 0;

    watchedItems.forEach(item => {
      const base = (item.unitCost || 0) * (item.orderedQty || 0);
      const disc = base * ((item.discountRate || 0) / 100);
      const taxable = base - disc;
      const t = taxable * ((item.taxRate || 0) / 100);

      subtotal += base;
      itemsDiscount += disc;
      tax += t;
    });

    const finalDiscount = itemsDiscount + (watchedDiscountAmount || 0);
    const finalAmount = Math.max(0, subtotal - finalDiscount + tax + (watchedShippingFee || 0));

    return {
      subtotal,
      discount: finalDiscount,
      tax,
      finalAmount
    };
  };

  const totals = calculateTotals();

  const handleAddVariant = (variant: any, product: any) => {
    const exists = watchedItems.some(it => it.variantId === variant.id);
    if (exists) {
      toast.error('Biến thể sản phẩm này đã được chọn trong đơn hàng!');
      return;
    }
    append({
      variantId: variant.id,
      variantName: `${product.name} - ${variant.name || 'Tiêu chuẩn'}`,
      sku: variant.sku || product.code,
      unitName: variant.unitName || 'cái',
      orderedQty: 10,
      unitCost: variant.costPrice || 0,
      discountRate: 0,
      taxRate: 10,
    });
    toast.success('Đã thêm sản phẩm vào danh mục mua sắm');
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={mode === 'create' ? 'Tạo mới dự thảo đơn nhập hàng' : 'Cấu hình lại đơn đặt mua hàng'}
        size="5xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-2">
          {/* Section 1: Core credentials */}
          <div className="bg-gradient-to-tr from-slate-50 to-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Building className="w-4 h-4 text-blue-500" />
              Thông tin hành chính đơn hàng
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Store field */}
              <div className="relative group">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Cửa hàng nhận *</label>
                <div className="relative">
                  <select
                    {...register('storeId')}
                    className="w-full pl-3 pr-8 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm font-semibold text-slate-700 bg-white outline-none focus:outline-none"
                  >
                    <option value="">-- Chọn cửa hàng nhận --</option>
                    {storesList?.map((st: any) => (
                      <option key={st.id} value={st.id}>{st.name} ({st.code})</option>
                    ))}
                  </select>
                </div>
                {errors.storeId && <p className="text-xs text-rose-500 mt-1">{errors.storeId.message}</p>}
              </div>

              {/* Supplier field */}
              <div className="relative group">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Nhà cung cấp *</label>
                <div className="relative">
                  <select
                    {...register('supplierId')}
                    className="w-full pl-3 pr-8 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm font-semibold text-slate-700 bg-white outline-none focus:outline-none"
                  >
                    <option value="">-- Chọn nhà cung cấp --</option>
                    {suppliersList?.content?.map((sup: any) => (
                      <option key={sup.id} value={sup.id}>{sup.name}</option>
                    ))}
                  </select>
                </div>
                {errors.supplierId && <p className="text-xs text-rose-500 mt-1">{errors.supplierId.message}</p>}
              </div>

              {/* Code PO */}
              <div className="relative group">
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Mã PO (để trống tự sinh)</label>
                <input
                  type="text"
                  {...register('code')}
                  placeholder="Ví dụ: PO-2026-0001"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm font-mono font-bold text-slate-700 outline-none focus:outline-none"
                />
                {errors.code && <p className="text-xs text-rose-500 mt-1">{errors.code.message}</p>}
              </div>
            </div>
          </div>

          {/* Section 2: Logistics & Terms */}
          <div className="bg-gradient-to-tr from-slate-50 to-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-500" />
              Điều khoản lịch trình & Giao nhận
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Ngày đặt hàng *</label>
                <input
                  type="date"
                  {...register('orderDate')}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm text-slate-600 font-semibold outline-none focus:outline-none"
                />
                {errors.orderDate && <p className="text-xs text-rose-500 mt-1">{errors.orderDate.message}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Dự kiến nhận</label>
                <input
                  type="date"
                  {...register('expectedDeliveryDate')}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm text-slate-600 font-semibold outline-none focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Hạn thanh toán (ngày)</label>
                <input
                  type="number"
                  {...register('paymentTermDays', { valueAsNumber: true })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm font-semibold text-slate-700 outline-none focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Phí vận chuyển (VND)</label>
                <input
                  type="number"
                  {...register('shippingFee', { valueAsNumber: true })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm font-semibold text-slate-700 outline-none focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Products details table */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-indigo-500" />
                Sản phẩm đặt mua nhập kho
              </h4>
              <button
                type="button"
                onClick={() => setIsItemSelectOpen(true)}
                className="px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Chọn sản phẩm từ danh mục
              </button>
            </div>

            {errors.items && (
              <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl border border-rose-100 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errors.items.message}</span>
              </div>
            )}

            <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm bg-white max-h-[300px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100 sticky top-0 z-10">
                  <tr>
                    <th className="p-4">Tên mặt hàng / SKU</th>
                    <th className="p-4 text-right w-36">Đơn giá vốn</th>
                    <th className="p-4 text-center w-28">Số lượng</th>
                    <th className="p-4 text-center w-24">Chiết khấu %</th>
                    <th className="p-4 text-center w-24">Thuế VAT %</th>
                    <th className="p-4 text-right w-36">Thành tiền</th>
                    <th className="p-4 text-center w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {fields.map((field, index) => {
                    const basePrice = (watchedItems[index]?.unitCost || 0) * (watchedItems[index]?.orderedQty || 0);
                    const disc = basePrice * ((watchedItems[index]?.discountRate || 0) / 100);
                    const taxVal = (basePrice - disc) * ((watchedItems[index]?.taxRate || 0) / 100);
                    const lineTotal = basePrice - disc + taxVal;

                    return (
                      <tr key={field.id} className="hover:bg-slate-50/20">
                        <td className="p-4">
                          <p className="font-bold text-slate-800">{watchedItems[index]?.variantName}</p>
                          <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                            {watchedItems[index]?.sku} | Đơn vị: <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{watchedItems[index]?.unitName || 'cái'}</span>
                          </p>
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            {...register(`items.${index}.unitCost` as const, { valueAsNumber: true })}
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-right font-semibold text-slate-700 bg-slate-50/30 outline-none focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            {...register(`items.${index}.orderedQty` as const, { valueAsNumber: true })}
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-center font-bold text-slate-800 bg-slate-50/30 outline-none focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            {...register(`items.${index}.discountRate` as const, { valueAsNumber: true })}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-center font-semibold text-slate-700 bg-slate-50/30 outline-none focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            {...register(`items.${index}.taxRate` as const, { valueAsNumber: true })}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-center font-semibold text-slate-700 bg-slate-50/30 outline-none focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </td>
                        <td className="p-4 text-right font-bold text-slate-800">
                          {formatCurrency(lineTotal)}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-all"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {fields.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-300 italic text-sm">
                        Đơn hàng trống. Hãy click nút "Chọn sản phẩm từ danh mục" để thêm hàng hóa.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 4: Invoice Breakdown summaries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Chiết khấu bổ sung tổng đơn (VND)</label>
                <input
                  type="number"
                  {...register('discountAmount', { valueAsNumber: true })}
                  placeholder="Nhập chiết khấu bổ sung (nếu có)..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Ghi chú PO</label>
                <textarea
                  {...register('note')}
                  rows={3}
                  placeholder="Nhập ghi chú hoặc yêu cầu vận chuyển đặc biệt..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-inner flex flex-col justify-center space-y-3.5">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Calculator className="w-5 h-5 text-indigo-500" />
                Bảng tính giá trị hóa đơn (Dự thảo)
              </h5>
              <div className="flex justify-between text-slate-500 text-sm">
                <span>Tổng tiền hàng gốc:</span>
                <span className="font-bold text-slate-700">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-rose-500 text-sm font-medium">
                <span>Chiết khấu tổng hợp (-):</span>
                <span>{formatCurrency(totals.discount)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-sm">
                <span>Thuế giá trị gia tăng (+):</span>
                <span className="font-bold text-slate-700">{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-sm">
                <span>Phí giao nhận hàng (+):</span>
                <span className="font-bold text-slate-700">{formatCurrency(watchedShippingFee)}</span>
              </div>
              <div className="h-px bg-blue-100 my-2" />
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-indigo-900 uppercase tracking-wider">Tổng giá trị đơn nhập:</span>
                <span className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent font-mono">
                  {formatCurrency(totals.finalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white font-bold rounded-2xl text-sm shadow-md shadow-blue-500/10 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu bản nháp đơn mua'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PRODUCT LIST SELECTOR OVERLAY/MODAL (DRAWER STYLE) */}
      <Modal
        isOpen={isItemSelectOpen}
        onClose={() => setIsItemSelectOpen(false)}
        title="Danh mục biến thể sản phẩm hệ thống"
        size="2xl"
      >
        <div className="space-y-4">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Gõ tên hoặc mã SKU sản phẩm cần tìm..."
              value={productKeyword}
              onChange={(e) => setProductKeyword(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all text-sm font-semibold text-slate-600 placeholder-slate-400"
            />
          </div>

          <div className="max-h-[350px] overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-2xl shadow-inner pr-1">
            {variantsPage?.content?.map((vari: any) => {
              const mappedProduct = {
                id: vari.productId,
                code: vari.productCode,
                name: vari.productName
              };
              return {
                ...vari,
                parentProduct: mappedProduct,
                costPrice: 0
              };
            }).map((item: any) => (
              <div key={item.id} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition-colors group">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                    {item.parentProduct.name} - {item.name || 'Tiêu chuẩn'}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold font-mono">
                    <span>SKU: {item.sku}</span>
                    <span>|</span>
                    <span>BC: {item.barcode || 'N/A'}</span>
                  </div>
                  <p className="text-xs text-indigo-500 font-black mt-1">
                    Giá nhập cơ bản: {formatCurrency(item.costPrice || 0)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddVariant(item, item.parentProduct)}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Chọn mua
                </button>
              </div>
            ))}
            {(!variantsPage || variantsPage.content?.length === 0) && (
              <div className="p-8 text-center text-slate-300 italic text-sm">
                Không tìm thấy biến thể sản phẩm nào.
              </div>
            )}
          </div>

          <div className="flex justify-end pt-3">
            <button
              onClick={() => setIsItemSelectOpen(false)}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Hoàn tất
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
