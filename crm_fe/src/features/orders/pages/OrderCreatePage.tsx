import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../../app/layouts';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { useCreateOrder, useValidatePromotion } from '../../../hooks/useOrder';
import { useSearchCustomers } from '../../../hooks/useCustomer';
import { useProductSearch } from '../../../hooks/useCatalog';
import { Customer } from '../../../types/customer';
import { Product } from '../../../types/catalog';
import { CreateOrderRequest } from '../../../types/order';
import OrderItemEditor, { OrderItemDraft } from '../components/OrderItemEditor';
import OrderSummary from '../components/OrderSummary';
import { ValidatePromotionResponse } from '../../../types/promotion';

const OrderCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const createOrder = useCreateOrder();
  const validatePromotion = useValidatePromotion();

  const [customerKeyword, setCustomerKeyword] = useState('');
  const [productKeyword, setProductKeyword] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedPromotionCode, setSelectedPromotionCode] = useState('');
  const [promotionValidationMessage, setPromotionValidationMessage] = useState('');
  const [promotionValidation, setPromotionValidation] = useState<ValidatePromotionResponse | null>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [items, setItems] = useState<OrderItemDraft[]>([]);

  const customerSearch = useSearchCustomers({ keyword: customerKeyword, page: 0, size: 10, sortBy: 'createdAt', sortDirection: 'DESC' });
  const productSearch = useProductSearch({ keyword: productKeyword, status: 'ACTIVE', page: 0, size: 20, includeDeleted: false });

  const customers = useMemo(() => customerSearch.data?.content ?? [], [customerSearch.data]);
  const products = useMemo(() => productSearch.data?.content ?? [], [productSearch.data]);

  const totalSubtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const price = Number(item.product?.sellingPrice || 0);
      return sum + price * item.quantity;
    }, 0);
  }, [items]);

  const totalDiscount = promotionValidation?.valid ? Number(promotionValidation.discountAmount || 0) : 0;
  const finalAmount = promotionValidation?.valid
    ? Number(promotionValidation.finalAmount || totalSubtotal)
    : totalSubtotal;

  React.useEffect(() => {
    setPromotionValidation(null);
    setPromotionValidationMessage('');
  }, [selectedPromotionCode, totalSubtotal]);

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleAddItem = () => {
    const product = products.find((item: Product) => item.id === selectedProductId);
    if (!product) return;

    setItems((currentItems) => {
      const existingIndex = currentItems.findIndex((item) => item.productId === product.id);
      if (existingIndex >= 0) {
        const nextItems = [...currentItems];
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          quantity: nextItems[existingIndex].quantity + selectedQuantity,
          product,
        };
        return nextItems;
      }

      return [...currentItems, { productId: product.id, quantity: selectedQuantity, product }];
    });
  };

  const handleValidatePromotion = async () => {
    if (!selectedPromotionCode.trim()) {
      setPromotionValidationMessage('');
      setPromotionValidation(null);
      return;
    }

    try {
      const response = await validatePromotion.mutateAsync({
        code: selectedPromotionCode.trim(),
        subtotal: String(totalSubtotal),
      });
      setPromotionValidation(response);
      setPromotionValidationMessage(response.valid ? '' : response.reason || 'Promotion không hợp lệ');
    } catch (error: any) {
      setPromotionValidation(null);
      setPromotionValidationMessage(error?.response?.data?.message || 'Không thể kiểm tra promotion');
    }
  };

  const handleSubmit = async () => {
    if (!selectedCustomer) return;
    if (items.length === 0) return;

    const payload: CreateOrderRequest = {
      customerId: selectedCustomer.id,
      promotionCode: selectedPromotionCode.trim() || undefined,
      note: note.trim() || undefined,
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    };

    await createOrder.mutateAsync(payload);
    navigate('/orders');
  };

  return (
    <PageContainer>
      <PageHeader title="Create Order" description="Create an order with selected customer and active products" />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Customer picker</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tìm khách hàng</label>
                <input
                  value={customerKeyword}
                  onChange={(event) => setCustomerKeyword(event.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Tên, mã hoặc số điện thoại"
                />
              </div>
              <div className="md:col-span-2 border border-gray-200 rounded-xl overflow-hidden">
                <div className="max-h-56 overflow-y-auto divide-y divide-gray-100">
                  {customers.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500">Không có khách hàng phù hợp.</div>
                  ) : (
                    customers.map((customer) => (
                      <button
                        key={customer.id}
                        type="button"
                        onClick={() => handleSelectCustomer(customer)}
                        className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${selectedCustomer?.id === customer.id ? 'bg-blue-50' : ''}`}
                      >
                        <div className="font-medium text-gray-900">{customer.fullName}</div>
                        <div className="text-xs text-gray-500">{customer.customerCode} {customer.phoneNumber || customer.phone || ''}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
            {selectedCustomer && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                Đã chọn: {selectedCustomer.fullName} ({selectedCustomer.customerCode})
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Product picker</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tìm sản phẩm</label>
                <input
                  value={productKeyword}
                  onChange={(event) => setProductKeyword(event.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Tên, mã hoặc barcode"
                />
              </div>
              <div className="md:col-span-2 border border-gray-200 rounded-xl overflow-hidden">
                <div className="max-h-56 overflow-y-auto divide-y divide-gray-100">
                  {products.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500">Không có sản phẩm active phù hợp.</div>
                  ) : (
                    products.map((product: Product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => setSelectedProductId(product.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${selectedProductId === product.id ? 'bg-blue-50' : ''}`}
                      >
                        <div className="font-medium text-gray-900">{product.code} - {product.name}</div>
                        <div className="text-xs text-gray-500">Giá bán: {product.sellingPrice || '—'} | Tồn kho: {product.stockQuantity ?? '—'}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            <OrderItemEditor
              availableProducts={products}
              items={items}
              selectedProductId={selectedProductId}
              selectedQuantity={selectedQuantity}
              onSelectedProductChange={setSelectedProductId}
              onSelectedQuantityChange={setSelectedQuantity}
              onAddItem={handleAddItem}
              onUpdateItemQuantity={(index, quantity) => setItems((currentItems) => currentItems.map((item, itemIndex) => itemIndex === index ? { ...item, quantity } : item))}
              onRemoveItem={(index) => setItems((currentItems) => currentItems.filter((_, itemIndex) => itemIndex !== index))}
            />
          </section>

          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Other info</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="Ghi chú cho đơn hàng"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Promotion code</label>
              <div className="flex gap-3">
                <input
                  value={selectedPromotionCode}
                  onChange={(event) => setSelectedPromotionCode(event.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Nhập mã promotion"
                />
                <Button type="button" variant="secondary" onClick={handleValidatePromotion}>
                  Apply promotion
                </Button>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <OrderSummary
            subtotalAmount={String(totalSubtotal)}
            discountAmount={String(totalDiscount)}
            totalAmount={String(finalAmount)}
            promotionCode={selectedPromotionCode}
            validationMessage={promotionValidationMessage}
          />

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
            <Button type="button" variant="primary" className="w-full" onClick={handleSubmit} loading={createOrder.isPending} disabled={!selectedCustomer || items.length === 0}>
              Tạo đơn hàng
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => navigate('/orders')}>
              Hủy
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default OrderCreatePage;
