import React from 'react';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { Plus } from 'lucide-react';

const StoreListPage: React.FC = () => {
  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader
          title="Stores"
          description="Manage all your retail locations"
        />
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
        >
          Add Store
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        <EmptyState
          title="No stores yet"
          description="Add your first store location to get started"
          action={
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Add First Store
            </Button>
          }
        />
      </div>
    </PageContainer>
  );
};

export default StoreListPage;
