import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageContainer } from '../../../app/layouts';
import { Button, EmptyState, PageHeader, Spinner } from '../../../components/common';
import { useCancelOrder, useConfirmOrder, useOrderDetail, useOrderHistories, usePayOrder } from '../../../hooks/useOrder';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { useAuthStore } from '../../../stores/authStore';

const formatMoney = (value?: string) => {
  if (!value) return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return value;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(num);
};

const formatDateTime = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(date);
};

const OrderDetailPage: React.FC = () => {
  const params = useParams();
  const navigate = useNavigate();
  const orderId = params.orderId || '';

  const orderQuery = useOrderDetail(orderId);
  const historyQuery = useOrderHistories(orderId);
  const confirmOrder = useConfirmOrder();
  const payOrder = usePayOrder();
  const cancelOrder = useCancelOrder();
  const canUpdateOrders = useAuthStore((state) => state.user?.permissions.includes('ORDER:UPDATE') ?? false);

  const order = orderQuery.data;
  const histories = historyQuery.data ?? [];

  if (orderQuery.isLoading) {
    return <Spinner fullScreen />;
  }

  if (!order) {
    return (
      <PageContainer>
        <EmptyState
          title="Không tìm thấy đơn hàng"
          description="Đơn hàng này không tồn tại hoặc đã bị xóa."
          action={<Button onClick={() => navigate('/orders')}>Quay lại danh sách</Button>}
        />
      </PageContainer>
    );
  }

  const handleConfirm = async () => {
    await confirmOrder.mutateAsync(order.id);
    orderQuery.refetch();
    historyQuery.refetch();
  };

  const handlePay = async () => {
    await payOrder.mutateAsync(order.id);
    orderQuery.refetch();
    historyQuery.refetch();
  };

  const handleCancel = async () => {
    await cancelOrder.mutateAsync(order.id);
    orderQuery.refetch();
    historyQuery.refetch();
  };

  return (
    <PageContainer>
      <div className="flex items-center justify-between gap-4 mb-8">
        <PageHeader title={`Order ${order.orderCode}`} description={`${order.customerName || order.customerCode || order.customerId} • ${formatDateTime(order.createdAt)}`} />
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/orders')}>Back</Button>
          {canUpdateOrders && order.status === 'DRAFT' && <Button onClick={handleConfirm} loading={confirmOrder.isPending}>Confirm</Button>}
          {canUpdateOrders && order.status === 'CONFIRMED' && <Button onClick={handlePay} loading={payOrder.isPending}>Pay</Button>}
          {canUpdateOrders && order.status !== 'PAID' && order.status !== 'CANCELLED' && (
            <Button variant="danger" onClick={handleCancel} loading={cancelOrder.isPending}>Cancel</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Order items</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Sản phẩm</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Đơn giá</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Quantity</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Line total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {order.items.map((item) => (
                    <tr key={item.id || `${item.productId}-${item.productCode}`}>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        <div className="font-medium">{item.productName || item.productCode || item.productId}</div>
                        <div className="text-xs text-gray-500">{item.productCode || item.productId}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 text-right">{formatMoney(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">{formatMoney(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
            <h2 className="text-lg font-semibold text-gray-900">Totals</h2>
            <div className="flex items-center justify-between text-sm"><span className="text-gray-600">Subtotal</span><span className="font-semibold">{formatMoney(order.subtotalAmount)}</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-gray-600">Discount</span><span className="font-semibold">{formatMoney(order.discountAmount)}</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-gray-600">Total</span><span className="text-lg font-bold text-blue-700">{formatMoney(order.totalAmount)}</span></div>
            {order.promotionCode && <div className="text-xs text-gray-500">Promotion: {order.promotionCode}</div>}
            {order.note && <div className="text-xs text-gray-500">Note: {order.note}</div>}
          </section>

          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
            <h2 className="text-lg font-semibold text-gray-900">Status history</h2>
            {historyQuery.isLoading ? (
              <div className="text-sm text-gray-500">Đang tải lịch sử...</div>
            ) : histories.length === 0 ? (
              <div className="text-sm text-gray-500">Chưa có lịch sử trạng thái.</div>
            ) : (
              <div className="space-y-3">
                {histories.map((item) => (
                  <div key={item.id} className="rounded-xl border border-gray-200 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <OrderStatusBadge status={item.status} />
                      <span className="text-xs text-gray-500">{formatDateTime(item.createdAt)}</span>
                    </div>
                    <div className="mt-2 text-sm text-gray-700">{item.note || 'Không có ghi chú'}</div>
                    <div className="mt-1 text-xs text-gray-500">{item.createdBy || 'System'}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </PageContainer>
  );
};

export default OrderDetailPage;
