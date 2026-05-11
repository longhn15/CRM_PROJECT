import React from 'react';
import { PageHeader } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';

const SettingsPage: React.FC = () => {
  return (
    <PageContainer>
      <PageHeader
        title="Settings"
        description="Manage your account and system preferences"
      />

      <div className="text-center py-12">
        <p className="text-gray-600">Settings page coming soon...</p>
      </div>
    </PageContainer>
  );
};

export default SettingsPage;
