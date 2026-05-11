import React from 'react';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { Plus } from 'lucide-react';

const PromotionListPage: React.FC = () => {
  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader
          title="Promotions"
          description="Create and manage promotional campaigns"
        />
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
        >
          New Promotion
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        <EmptyState
          title="No promotions yet"
          description="Create a promotion to get started"
          action={
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Create First Promotion
            </Button>
          }
        />
      </div>
    </PageContainer>
  );
};

export default PromotionListPage;
