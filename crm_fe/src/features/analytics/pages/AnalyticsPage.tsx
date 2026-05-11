import React from 'react';
import { PageHeader } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';

const AnalyticsPage: React.FC = () => {
  return (
    <PageContainer>
      <PageHeader
        title="Analytics"
        description="View business insights and performance metrics"
      />

      <div className="text-center py-12">
        <p className="text-gray-600">Analytics dashboard coming soon...</p>
      </div>
    </PageContainer>
  );
};

export default AnalyticsPage;
