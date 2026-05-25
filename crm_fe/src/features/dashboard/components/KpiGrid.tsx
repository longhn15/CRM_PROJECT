import React from 'react';
import { Users, Package2, ShoppingCart, TrendingUp } from 'lucide-react';
import { DashboardSummary } from '../../../types/dashboard';

interface KpiGridProps {
  summary?: DashboardSummary | null;
  isLoading?: boolean;
}

const formatMoney = (value?: string | number) => {
  if (value === undefined || value === null) return '—';
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return String(value);
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(numeric);
};

const cards = [
  {
    key: 'totalCustomers',
    label: 'Tổng khách hàng',
    icon: Users,
    accent: 'from-sky-500 to-cyan-500',
  },
  {
    key: 'activeProducts',
    label: 'Sản phẩm active',
    icon: Package2,
    accent: 'from-emerald-500 to-green-500',
  },
  {
    key: 'totalOrders',
    label: 'Tổng đơn hàng',
    icon: ShoppingCart,
    accent: 'from-amber-500 to-orange-500',
  },
  {
    key: 'revenueToday',
    label: 'Doanh thu hôm nay',
    icon: TrendingUp,
    accent: 'from-violet-500 to-fuchsia-500',
  },
] as const;

const KpiGrid: React.FC<KpiGridProps> = ({ summary, isLoading }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const rawValue = summary?.[card.key as keyof DashboardSummary];
        const displayValue = card.key === 'revenueToday' ? formatMoney(rawValue as string | number) : (rawValue ?? '—');

        return (
          <div key={card.key} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent}`} />
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                  {isLoading ? <span className="inline-block h-8 w-24 animate-pulse rounded bg-gray-200" /> : displayValue}
                </p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent} text-white shadow-lg`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KpiGrid;
