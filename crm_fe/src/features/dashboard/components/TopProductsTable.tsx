import React from 'react';
import { TopProduct } from '../../../types/dashboard';

interface TopProductsTableProps {
  data?: TopProduct[];
  isLoading?: boolean;
}

const formatMoney = (value?: string | number) => {
  if (value === undefined || value === null) return '—';
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return String(value);
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(numeric);
};

const TopProductsTable: React.FC<TopProductsTableProps> = ({ data, isLoading }) => {
  const rows = data ?? [];

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Top products</h2>
          <p className="text-sm text-gray-500">Sản phẩm bán chạy từ các order đã thanh toán.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="h-14 rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 text-sm text-gray-500">
          Chưa có dữ liệu top products.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-gray-500">Sản phẩm</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-gray-500">Số lượng</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-gray-500">Doanh thu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {rows.map((item) => (
                <tr key={item.productId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-gray-900">{item.productName || '—'}</span>
                      <span className="text-xs text-gray-500">{item.productCode || item.productId}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{item.quantitySold}</td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900">{formatMoney(item.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default TopProductsTable;
