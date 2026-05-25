import React from 'react';
import { PageHeader, Button, EmptyState, Spinner } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { useDashboardSummary, useRevenue, useTopProducts } from '../../../hooks/useDashboard';
import KpiGrid from '../components/KpiGrid';
import RevenueChart from '../components/RevenueChart';
import TopProductsTable from '../components/TopProductsTable';

const DashboardPage: React.FC = () => {
  const summaryQuery = useDashboardSummary();
  const revenueQuery = useRevenue(7);
  const topProductsQuery = useTopProducts(5);

  const isLoading = summaryQuery.isLoading || revenueQuery.isLoading || topProductsQuery.isLoading;
  const hasError = summaryQuery.isError || revenueQuery.isError || topProductsQuery.isError;

  return (
    <PageContainer className="max-w-[1600px] w-full">
      <div className="flex items-center justify-between gap-4 mb-8">
        <PageHeader
          title="Dashboard"
          description="Welcome to CRM Retail. Here's your business overview."
        />
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Refresh
        </Button>
      </div>

      {hasError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
          Không thể tải dashboard. Vui lòng thử lại sau.
        </div>
      ) : isLoading && !summaryQuery.data && !revenueQuery.data && !topProductsQuery.data ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="mb-8">
            <KpiGrid summary={summaryQuery.data} isLoading={summaryQuery.isLoading} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            <div className="xl:col-span-8 space-y-6 min-w-0">
              <RevenueChart data={revenueQuery.data} isLoading={revenueQuery.isLoading} />
            </div>

            <div className="xl:col-span-4 space-y-6 min-w-0">
              <TopProductsTable data={topProductsQuery.data} isLoading={topProductsQuery.isLoading} />
            </div>
          </div>
        </>
      )}

      {!hasError && !isLoading && !summaryQuery.data && !revenueQuery.data && !topProductsQuery.data && (
        <div className="mt-8">
          <EmptyState
            title="No dashboard data"
            description="Hệ thống chưa có dữ liệu để hiển thị."
          />
        </div>
      )}
    </PageContainer>
  );
};

export default DashboardPage;
