import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Product } from '../../../types/catalog';

export interface OrderItemDraft {
  productId: string;
  quantity: number;
  product?: Product;
}

interface OrderItemEditorProps {
  availableProducts: Product[];
  items: OrderItemDraft[];
  selectedProductId: string;
  selectedQuantity: number;
  onSelectedProductChange: (productId: string) => void;
  onSelectedQuantityChange: (quantity: number) => void;
  onAddItem: () => void;
  onUpdateItemQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
}

const formatMoney = (value?: string) => {
  if (!value) return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return value;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(num);
};

const OrderItemEditor: React.FC<OrderItemEditorProps> = ({
  availableProducts,
  items,
  selectedProductId,
  selectedQuantity,
  onSelectedProductChange,
  onSelectedQuantityChange,
  onAddItem,
  onUpdateItemQuantity,
  onRemoveItem,
}) => {
  const selectedProduct = availableProducts.find((item) => item.id === selectedProductId);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-7">
          <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
          <select
            value={selectedProductId}
            onChange={(event) => onSelectedProductChange(event.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">Chọn sản phẩm</option>
            {availableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.code} - {product.name}
              </option>
            ))}
          </select>
          {selectedProduct && (
            <p className="mt-1 text-xs text-gray-500">
              Giá bán: {formatMoney(selectedProduct.sellingPrice)} | Tồn kho: {selectedProduct.stockQuantity ?? '—'}
            </p>
          )}
        </div>

        <div className="md:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
          <input
            type="number"
            min={1}
            value={selectedQuantity}
            onChange={(event) => onSelectedQuantityChange(Number(event.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={onAddItem}
            disabled={!selectedProductId || selectedQuantity < 1}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Thêm
          </button>
        </div>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-xl">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Sản phẩm</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Giá bán</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Quantity</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Thành tiền</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {items.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-sm text-gray-500 text-center" colSpan={5}>
                  Chưa có sản phẩm nào trong đơn.
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={`${item.productId}-${index}`}>
                  <td className="px-4 py-3 text-sm text-gray-800">{item.product?.name || item.productId}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 text-right">{formatMoney(item.product?.sellingPrice)}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 text-right">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) => onUpdateItemQuantity(index, Number(event.target.value))}
                      className="w-24 text-right border border-gray-300 rounded-lg px-3 py-2"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 text-right">
                    {formatMoney(
                      item.product?.sellingPrice && item.quantity
                        ? String(Number(item.product.sellingPrice) * item.quantity)
                        : undefined
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveItem(index)}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderItemEditor;
