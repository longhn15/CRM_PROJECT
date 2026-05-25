import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageContainer } from '../../../app/layouts';
import { Button, EmptyState, PageHeader, Pagination } from '../../../components/common';
import { useOrders } from '../../../hooks/useOrder';
import { OrderResponse } from '../../../types/order';
import OrderStatusBadge from '../components/OrderStatusBadge';

const OrderListPage: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const pageSize = 20;
  const { data, isLoading, isFetching } = useOrders(page, pageSize);

  const orders = useMemo(() => data?.content ?? [], [data]);
  const totalElements = data?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? 0;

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

  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader title="Orders" description="View and manage all orders" />
        <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={() => navigate('/orders/create')}>
          New Order
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {isFetching && (
          <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
            <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-blue-600" />
            <span>Đang tải dữ liệu...</span>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No orders yet"
              description="Orders will appear here as they are created"
              action={
                <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={() => navigate('/orders/create')}>
                  Create First Order
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500">Mã đơn</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500">Khách hàng</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500">Trạng thái</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500 text-right">Tạm tính</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500 text-right">Giảm giá</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500 text-right">Tổng tiền</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-gray-500">Tạo lúc</th>
                    <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-gray-500">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order: OrderResponse) => (
                    <tr key={order.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800 whitespace-nowrap">{order.orderCode}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-800">{order.customerName || '—'}</span>
                          <span className="text-xs text-gray-500">{order.customerCode || order.customerId}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap"><OrderStatusBadge status={order.status} /></td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-right whitespace-nowrap">{formatMoney(order.subtotalAmount)}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-right whitespace-nowrap">{formatMoney(order.discountAmount)}</td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right whitespace-nowrap">{formatMoney(order.totalAmount)}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Button variant="ghost" size="sm" onClick={() => navigate(`/orders/${order.id}`)}>
                          Xem chi tiết
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalElements > 0 && (
              <Pagination
                currentPage={page + 1}
                pageSize={pageSize}
                totalPage={totalPages}
                totalElements={totalElements}
                handlePagination={(nextPage) => setPage(nextPage - 1)}
              />
            )}
          </>
        )}
      </div>
    </PageContainer>
  );
};

export default OrderListPage;
