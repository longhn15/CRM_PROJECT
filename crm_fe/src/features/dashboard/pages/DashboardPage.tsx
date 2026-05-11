import React from 'react';
import { PageHeader, Button } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';

const DashboardPage: React.FC = () => {
  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        description="Welcome to CRM Retail. Here's your business overview."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* KPI Cards - Placeholder */}
        {[
          { title: 'Total Revenue', value: '$45,231', change: '+12%' },
          { title: 'Orders', value: '1,234', change: '+8%' },
          { title: 'Customers', value: '892', change: '+15%' },
          { title: 'Conversion Rate', value: '3.2%', change: '+2%' },
        ].map((kpi, index) => (
          <div
            key={index}
            className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm"
          >
            <p className="text-sm text-gray-600 mb-1">{kpi.title}</p>
            <p className="text-3xl font-bold text-gray-900 mb-2">{kpi.value}</p>
            <p className="text-sm text-green-600">{kpi.change}</p>
          </div>
        ))}
      </div>

      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Dashboard content coming soon...</p>
        <Button variant="primary">Learn More</Button>
      </div>
    </PageContainer>
  );
};

export default DashboardPage;
