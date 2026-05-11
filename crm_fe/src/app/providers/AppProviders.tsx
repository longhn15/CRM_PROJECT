import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../../services/query/queryClient';
import { ToastProvider } from '../../components/Toast';
import ErrorBoundary from '../../components/common/ErrorBoundary';

interface AppProvidersProps {
  children: React.ReactNode;
}

const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default AppProviders;
