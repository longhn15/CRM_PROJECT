import React, { Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import Spinner from '../../components/common/Spinner';

// Layout
import { AppLayout, AuthLayout } from '../layouts';

// Auth pages (existing)
import LoginPage from '../../pages/LoginPage';
import SignUpPage from '../../pages/SignUpPage';
import ResetPasswordPage from '../../pages/ResetPasswordPage';

// Feature pages (stubs)
import DashboardPage from '../../features/dashboard/pages/DashboardPage';
import CustomerListPage from '../../features/customers/pages/CustomerListPage';
import ProductListPage from '../../features/products/pages/ProductListPage';
import OrderListPage from '../../features/orders/pages/OrderListPage';
import PromotionListPage from '../../features/promotions/pages/PromotionListPage';
import StoreListPage from '../../features/stores/pages/StoreListPage';
import AnalyticsPage from '../../features/analytics/pages/AnalyticsPage';
import SettingsPage from '../../features/settings/pages/SettingsPage';
import StaffPage from '../../features/staff/pages/StaffPage';

// Roles pages
import CreateRole from '../../features/roles/pages/CreateRolePage';
import PermissionMatrix from '../../features/roles/pages/PermissionMatrixPage';
import RoleManagement from '../../features/roles/pages/RoleManagementPage';
import UserOverrides from '../../features/roles/pages/UserOverridesPage';

import ProtectedRoute from './ProtectedRoute';

export const routes = [
  // Public routes
  {
    path: '/login',
    element: (
      <AuthLayout>
        <LoginPage />
      </AuthLayout>
    ),
  },
  {
    path: '/signup',
    element: (
      <AuthLayout>
        <SignUpPage />
      </AuthLayout>
    ),
  },
  {
    path: '/reset-password',
    element: (
      <AuthLayout>
        <ResetPasswordPage />
      </AuthLayout>
    ),
  },

  // Protected routes
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <DashboardPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/customers',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <CustomerListPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/products',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <ProductListPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <OrderListPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/promotions',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <PromotionListPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/stores',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <StoreListPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/analytics',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <AnalyticsPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/settings',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <SettingsPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/staff',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <StaffPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },

  {
    path: '/roles/create',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <CreateRole />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/roles/permission-matrix',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <PermissionMatrix />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/roles/management',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <RoleManagement />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/roles/user-overrides',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <UserOverrides />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },

  // Fallback
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
];
