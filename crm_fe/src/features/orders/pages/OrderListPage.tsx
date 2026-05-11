import React from 'react';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { Plus } from 'lucide-react';

const OrderListPage: React.FC = () => {
  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader
          title="Orders"
          description="View and manage all orders"
        />
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
        >
          New Order
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        <EmptyState
          title="No orders yet"
          description="Orders will appear here as they are created"
          action={
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Create First Order
            </Button>
          }
        />
      </div>
    </PageContainer>
  );
};

export default OrderListPage;
