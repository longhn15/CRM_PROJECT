import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import ProtectedRoute from './ProtectedRoute'
import PermissionRoute from './PermissionRoute'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import MainLayout from '@/app/layouts/MainLayout'
import AuthLayout from '@/app/layouts/AuthLayout'

// Lazy-loaded pages for code splitting
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const CustomerListPage = lazy(() => import('@/features/customers/pages/CustomerListPage'))
const CustomerCreatePage = lazy(() => import('@/features/customers/pages/CustomerCreatePage'))
const CustomerEditPage = lazy(() => import('@/features/customers/pages/CustomerEditPage'))
const CustomerDetailPage = lazy(() => import('@/features/customers/pages/CustomerDetailPage'))
const ProductListPage = lazy(() => import('@/features/products/pages/ProductListPage'))
const ProductCreatePage = lazy(() => import('@/features/products/pages/ProductCreatePage'))
const ProductEditPage = lazy(() => import('@/features/products/pages/ProductEditPage'))
const OrderListPage = lazy(() => import('@/features/orders/pages/OrderListPage'))
const OrderCreatePage = lazy(() => import('@/features/orders/pages/OrderCreatePage'))
const OrderDetailPage = lazy(() => import('@/features/orders/pages/OrderDetailPage'))
const PromotionListPage = lazy(() => import('@/features/promotions/pages/PromotionListPage'))
const PromotionCreatePage = lazy(() => import('@/features/promotions/pages/PromotionCreatePage'))
const PromotionEditPage = lazy(() => import('@/features/promotions/pages/PromotionEditPage'))
const UserListPage = lazy(() => import('@/features/users/pages/UserListPage'))
const UserCreatePage = lazy(() => import('@/features/users/pages/UserCreatePage'))
const UserEditPage = lazy(() => import('@/features/users/pages/UserEditPage'))

const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Spin size="large" />
  </div>
)

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public auth routes */}
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          </Route>

          {/* Protected routes requiring authentication */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />

              <Route
                path={ROUTES.DASHBOARD}
                element={
                  <PermissionRoute permission={PERMISSIONS.DASHBOARD_VIEW}>
                    <DashboardPage />
                  </PermissionRoute>
                }
              />

              {/* Customer routes */}
              <Route
                path={ROUTES.CUSTOMERS}
                element={
                  <PermissionRoute permission={PERMISSIONS.CUSTOMER_VIEW}>
                    <CustomerListPage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.CUSTOMER_CREATE}
                element={
                  <PermissionRoute permission={PERMISSIONS.CUSTOMER_CREATE}>
                    <CustomerCreatePage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.CUSTOMER_EDIT}
                element={
                  <PermissionRoute permission={PERMISSIONS.CUSTOMER_UPDATE}>
                    <CustomerEditPage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.CUSTOMER_DETAIL}
                element={
                  <PermissionRoute permission={PERMISSIONS.CUSTOMER_VIEW}>
                    <CustomerDetailPage />
                  </PermissionRoute>
                }
              />

              {/* Product routes */}
              <Route
                path={ROUTES.PRODUCTS}
                element={
                  <PermissionRoute permission={PERMISSIONS.PRODUCT_VIEW}>
                    <ProductListPage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.PRODUCT_CREATE}
                element={
                  <PermissionRoute permission={PERMISSIONS.PRODUCT_CREATE}>
                    <ProductCreatePage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.PRODUCT_EDIT}
                element={
                  <PermissionRoute permission={PERMISSIONS.PRODUCT_UPDATE}>
                    <ProductEditPage />
                  </PermissionRoute>
                }
              />

              {/* Order routes */}
              <Route
                path={ROUTES.ORDERS}
                element={
                  <PermissionRoute permission={PERMISSIONS.ORDER_VIEW}>
                    <OrderListPage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.ORDER_CREATE}
                element={
                  <PermissionRoute permission={PERMISSIONS.ORDER_CREATE}>
                    <OrderCreatePage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.ORDER_DETAIL}
                element={
                  <PermissionRoute permission={PERMISSIONS.ORDER_VIEW}>
                    <OrderDetailPage />
                  </PermissionRoute>
                }
              />

              {/* Promotion routes */}
              <Route
                path={ROUTES.PROMOTIONS}
                element={
                  <PermissionRoute permission={PERMISSIONS.PROMOTION_VIEW}>
                    <PromotionListPage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.PROMOTION_CREATE}
                element={
                  <PermissionRoute permission={PERMISSIONS.PROMOTION_CREATE}>
                    <PromotionCreatePage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.PROMOTION_EDIT}
                element={
                  <PermissionRoute permission={PERMISSIONS.PROMOTION_UPDATE}>
                    <PromotionEditPage />
                  </PermissionRoute>
                }
              />

              {/* User management routes */}
              <Route
                path={ROUTES.USERS}
                element={
                  <PermissionRoute permission={PERMISSIONS.USER_VIEW}>
                    <UserListPage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.USER_CREATE}
                element={
                  <PermissionRoute permission={PERMISSIONS.USER_CREATE}>
                    <UserCreatePage />
                  </PermissionRoute>
                }
              />
              <Route
                path={ROUTES.USER_EDIT}
                element={
                  <PermissionRoute permission={PERMISSIONS.USER_UPDATE}>
                    <UserEditPage />
                  </PermissionRoute>
                }
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
