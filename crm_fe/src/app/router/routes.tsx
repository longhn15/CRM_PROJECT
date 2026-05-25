import React, { Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import Spinner from '../../components/common/Spinner';

// Layout
import { AppLayout, AuthLayout } from '../layouts';

// Auth pages (existing)
import LoginPage from '../../pages/LoginPage';
import SignUpPage from '../../pages/SignUpPage';
import ForgotPasswordPage from '../../pages/ForgotPasswordPage';
import FirstTimePasswordResetPage from '../../pages/FirstTimePasswordResetPage';

// Feature pages (stubs)
import DashboardPage from '../../features/dashboard/pages/DashboardPage';
import CustomerListPage from '../../features/customers/pages/CustomerListPage';
import ProductManagementPage from '../../features/catalog/pages/ProductManagementPage';
import CategoryManagementPage from '../../features/catalog/pages/CategoryManagementPage';
import UnitManagementPage from '../../features/catalog/pages/UnitManagementPage';
import BrandManagementPage from '../../features/catalog/pages/BrandManagementPage';
import OrderListPage from '../../features/orders/pages/OrderListPage';
import OrderCreatePage from '../../features/orders/pages/OrderCreatePage';
import OrderDetailPage from '../../features/orders/pages/OrderDetailPage';
import PromotionListPage from '../../features/promotions/pages/PromotionListPage';
import StoreListPage from '../../features/stores/pages/StoreListPage';
import AnalyticsPage from '../../features/analytics/pages/AnalyticsPage';
import SettingsPage from '../../features/settings/pages/SettingsPage';
import StaffManagementPage from '../../features/staff/pages/StaffManagementPage';

// IAM pages
import UserManagementPage from '../../features/users/pages/UserManagementPage';
import CreateRole from '../../features/roles/pages/CreateRolePage';
import PermissionMatrix from '../../features/roles/pages/PermissionMatrixPage';
import PermissionManagement from '../../features/roles/pages/PermissionManagementPage';
import RoleManagement from '../../features/roles/pages/RoleManagementPage';
import ModuleManagement from '../../features/roles/pages/ModuleManagementPage';
import ResourceManagement from '../../features/roles/pages/ResourceManagementPage';
import ActionManagement from '../../features/roles/pages/ActionManagementPage';
import UserOverrides from '../../features/users/pages/UserOverridesPage';

import ProtectedRoute from './ProtectedRoute';

export const routes = [
  {
    path: '/iam/roles',
    element: (
      <ProtectedRoute requiredPermissions={['ROLE:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <RoleManagement />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/roles/create',
    element: (
      <ProtectedRoute requiredPermissions={['ROLE:CREATE']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <CreateRole />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/roles/:roleId/permissions',
    element: (
      <ProtectedRoute requiredPermissions={['ROLE:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <PermissionMatrix />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/permissions',
    element: (
      <ProtectedRoute requiredPermissions={['PERMISSION:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <PermissionManagement />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users',
    element: (
      <ProtectedRoute requiredPermissions={['USER:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <UserManagementPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/modules',
    element: (
      <ProtectedRoute requiredPermissions={['MODULE:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <ModuleManagement />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/resources',
    element: (
      <ProtectedRoute requiredPermissions={['RESOURCE:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <ResourceManagement />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/actions',
    element: (
      <ProtectedRoute requiredPermissions={['ACTION:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <ActionManagement />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/iam/users/:userId/overrides',
    element: (
      <ProtectedRoute requiredPermissions={['USER_PERMISSION:READ']}>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <UserOverrides />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },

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
    path: '/first-time-setup',
    element: (
      <AuthLayout>
        <FirstTimePasswordResetPage />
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
    path: '/forgot-password',
    element: (
      <AuthLayout>
        <ForgotPasswordPage />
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
            <ProductManagementPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <CategoryManagementPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/units',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <UnitManagementPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/brands',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <BrandManagementPage />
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
    path: '/orders/create',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <OrderCreatePage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:orderId',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <OrderDetailPage />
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
    path: '/staffs',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Suspense fallback={<Spinner fullScreen />}>
            <StaffManagementPage />
          </Suspense>
        </AppLayout>
      </ProtectedRoute>
    ),
  },

  {
    path: '/roles/create',
    element: <Navigate to="/iam/roles/create" replace />,
  },
  {
    path: '/roles/permission-matrix',
    element: <Navigate to="/iam/roles" replace />,
  },
  {
    path: '/roles/management',
    element: <Navigate to="/iam/roles" replace />,
  },
  {
    path: '/roles/user-overrides',
    element: <Navigate to="/users" replace />,
  },

  // Fallback
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
];


