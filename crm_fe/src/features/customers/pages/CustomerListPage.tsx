import React from 'react';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { Plus } from 'lucide-react';

const CustomerListPage: React.FC = () => {
  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader
          title="Customers"
          description="Manage and view all your customers"
        />
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
        >
          Add Customer
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        <EmptyState
          title="No customers yet"
          description="Start by adding your first customer to the system"
          action={
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Add First Customer
            </Button>
          }
        />
      </div>
    </PageContainer>
  );
};

export default CustomerListPage;
