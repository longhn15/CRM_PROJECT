import React, { useMemo } from 'react';
import { RevenueData } from '../../../types/dashboard';

interface RevenueChartProps {
  data?: RevenueData[];
  isLoading?: boolean;
}

const formatMoney = (value?: string | number) => {
  if (value === undefined || value === null) return '—';
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return String(value);
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(numeric);
};

const formatDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' }).format(date);
};

const RevenueChart: React.FC<RevenueChartProps> = ({ data, isLoading }) => {
  const normalized = useMemo(() => data ?? [], [data]);
  const maxRevenue = useMemo(() => {
    return normalized.reduce((max, item) => Math.max(max, Number(item.revenue || 0) || 0), 0);
  }, [normalized]);

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Doanh thu 7 ngày</h2>
          <p className="text-sm text-gray-500">So sánh doanh thu theo ngày từ order PAID.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
        </div>
      ) : normalized.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 text-sm text-gray-500">
          Chưa có dữ liệu doanh thu.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-7 gap-2 items-end h-64">
            {normalized.map((item) => {
              const revenue = Number(item.revenue || 0) || 0;
              const height = maxRevenue > 0 ? Math.max((revenue / maxRevenue) * 100, 6) : 6;

              return (
                <div key={item.date} className="flex h-full flex-col justify-end gap-2">
                  <div className="group relative flex-1 flex items-end">
                    <div className="w-full rounded-t-2xl bg-gradient-to-t from-blue-600 to-cyan-400 transition-transform duration-300 group-hover:scale-[1.02]" style={{ height: `${height}%` }}>
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-lg bg-gray-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                        {formatMoney(item.revenue)}
                      </div>
                    </div>
                  </div>
                  <div className="text-center text-[11px] font-medium text-gray-500">{formatDate(item.date)}</div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600">
            <span>Max</span>
            <span className="font-semibold text-gray-900">{formatMoney(maxRevenue)}</span>
          </div>
        </div>
      )}
    </section>
  );
};

export default RevenueChart;
