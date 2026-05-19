import React from 'react';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { Plus } from 'lucide-react';

const ProductListPage: React.FC = () => {
  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader
          title="Products"
          description="Manage your product Category"
        />
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
        >
          Add Product
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        <EmptyState
          title="No products yet"
          description="Add your first product to get started"
          action={
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Add First Product
            </Button>
          }
        />
      </div>
    </PageContainer>
  );
};

export default ProductListPage;
