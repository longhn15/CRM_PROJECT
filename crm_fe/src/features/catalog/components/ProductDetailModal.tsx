import React from 'react';
import { Info } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { useProductDetail } from '../../../hooks/useCatalog';
import { Product } from '../../../types/catalog';

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  getStatusLabel: (status: string) => string;
  getStatusBadgeColor: (status: string) => string;
}

export default function ProductDetailModal({
  isOpen,
  onClose,
  product,
  getStatusLabel,
  getStatusBadgeColor
}: ProductDetailModalProps) {
  // Query full product details including variants/media when modal opens
  const { data: refreshedProduct } = useProductDetail(product?.id || '', !!product?.id && isOpen);
  const currentProduct = refreshedProduct || product;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={currentProduct ? `Chi tiết sản phẩm: ${currentProduct.name}` : 'Chi tiết sản phẩm'}
      size="2xl"
      footer={
        <div className="flex justify-end w-full">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Đóng
          </button>
        </div>
      }
    >
      <div className="p-6 md:p-8 space-y-8 max-h-[75vh] overflow-y-auto">
        {/* Basic Information */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Info className="w-4 h-4 text-primary-brand" />
            <h3 className="text-sm font-bold text-slate-700 font-be-vietnam">Thông tin cơ bản</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Mã sản phẩm</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700">
                {currentProduct?.code || '—'}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Trạng thái</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 flex items-center">
                {currentProduct ? (
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(currentProduct.status)}`}>
                    {getStatusLabel(currentProduct.status)}
                  </span>
                ) : '—'}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Tên sản phẩm</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-800">
                {currentProduct?.name || '—'}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Mô tả</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 whitespace-pre-wrap min-h-[80px]">
                {currentProduct?.description || 'Chưa có mô tả ngắn về sản phẩm.'}
              </div>
            </div>
          </div>
        </div>

        {/* Categorization & Taxonomy */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">category</span>
            <h3 className="text-sm font-bold text-slate-700 font-be-vietnam">Phân loại</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Danh mục</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700">
                {currentProduct?.category?.name || '—'}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Thương hiệu</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700">
                {currentProduct?.brand?.name || '—'}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1.5 ml-1">Đơn vị tính</label>
              <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700">
                {currentProduct?.unit?.name || '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Variants List */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">layers</span>
            <h3 className="text-sm font-bold text-slate-700 font-be-vietnam">Danh sách biến thể</h3>
          </div>

          {currentProduct?.variants && currentProduct.variants.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-slate-100 shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-200">
                    <th className="px-4 py-3 text-[11px] font-bold tracking-widest uppercase text-slate-500 font-be-vietnam">Ảnh</th>
                    <th className="px-4 py-3 text-[11px] font-bold tracking-widest uppercase text-slate-500 font-be-vietnam">Tên biến thể</th>
                    <th className="px-4 py-3 text-[11px] font-bold tracking-widest uppercase text-slate-500 font-be-vietnam">Mã SKU</th>
                    <th className="px-4 py-3 text-[11px] font-bold tracking-widest uppercase text-slate-500 font-be-vietnam">Mã vạch</th>
                    <th className="px-4 py-3 text-[11px] font-bold tracking-widest uppercase text-slate-500 font-be-vietnam">Mặc định</th>
                    <th className="px-4 py-3 text-[11px] font-bold tracking-widest uppercase text-slate-500 font-be-vietnam">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentProduct.variants.map((v) => {
                    const variantCover = v.media && v.media.length > 0 ? v.media[0].url : null;
                    return (
                      <tr key={v.id} className="text-xs hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {variantCover ? (
                            <img
                              src={variantCover}
                              alt={v.sku}
                              className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                              <span className="material-symbols-outlined text-[16px]">
                                image
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-700">{v.name || '—'}</td>
                        <td className="px-4 py-3 text-slate-600 font-medium">{v.sku}</td>
                        <td className="px-4 py-3 text-slate-600 font-medium">{v.barcode || '—'}</td>
                        <td className="px-4 py-3">
                          {v.isDefault ? (
                            <span className="whitespace-nowrap inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-50 text-blue-600 border border-blue-100">Mặc định</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${v.status === 'ACTIVE' ? 'bg-success-brand/10 text-success-brand' : 'bg-on-surface/5 text-on-surface/40'}`}>
                            {v.status === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
              Không có biến thể nào.
            </div>
          )}
        </div>

        {/* Product Images */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <span className="material-symbols-outlined text-primary-brand text-[18px]">image</span>
            <h3 className="text-sm font-bold text-slate-700 font-be-vietnam">Hình ảnh sản phẩm</h3>
          </div>

          {currentProduct?.media && currentProduct.media.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {currentProduct.media.map((media, idx) => (
                <div key={media.id} className="relative w-24 h-24 rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  <img src={media.url} alt="product" className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <div className="absolute bottom-0 inset-x-0 bg-primary-brand text-white text-[9px] text-center py-0.5 font-bold uppercase tracking-wider">
                      Ảnh đại diện
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
              Sản phẩm chưa được tải ảnh lên.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
