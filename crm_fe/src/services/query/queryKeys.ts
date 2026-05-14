export const queryKeys = {
  all: ['query'],
  
  // Auth
  auth: () => [...queryKeys.all, 'auth'],
  authMe: () => [...queryKeys.auth(), 'me'],
  
  // Customers
  customers: () => [...queryKeys.all, 'customers'],
  customersList: (params?: any) => [...queryKeys.customers(), 'list', params],
  customerDetail: (id: string) => [...queryKeys.customers(), 'detail', id],
  
  // Products
  products: () => [...queryKeys.all, 'products'],
  productsList: (params?: any) => [...queryKeys.products(), 'list', params],
  productDetail: (id: string) => [...queryKeys.products(), 'detail', id],
  
  // Orders
  orders: () => [...queryKeys.all, 'orders'],
  ordersList: (params?: any) => [...queryKeys.orders(), 'list', params],
  orderDetail: (id: string) => [...queryKeys.orders(), 'detail', id],
  
  // Promotions
  promotions: () => [...queryKeys.all, 'promotions'],
  promotionsList: (params?: any) => [...queryKeys.promotions(), 'list', params],
  promotionDetail: (id: string) => [...queryKeys.promotions(), 'detail', id],
  
  // Stores
  stores: () => [...queryKeys.all, 'stores'],
  storesList: (params?: any) => [...queryKeys.stores(), 'list', params],
  storeDetail: (id: string) => [...queryKeys.stores(), 'detail', id],
  
  // Analytics
  analytics: () => [...queryKeys.all, 'analytics'],
  analyticsOverview: () => [...queryKeys.analytics(), 'overview'],

  // IAM (Identity and Access Management)
  iam: () => [...queryKeys.all, 'iam'],
  roles: () => [...queryKeys.iam(), 'roles'],
  rolesList: () => [...queryKeys.roles(), 'list'],
  roleDetail: (id: string) => [...queryKeys.roles(), 'detail', id],
  rolePermissions: (id: string) => [...queryKeys.roles(), 'permissions', id],
  permissions: () => [...queryKeys.iam(), 'permissions'],
  permissionsList: () => [...queryKeys.permissions(), 'list'],
  permissionDetail: (id: string) => [...queryKeys.permissions(), 'detail', id],
  permissionMatrix: () => [...queryKeys.permissions(), 'matrix'],
  userPermissions: (userId: string) => [...queryKeys.iam(), 'userPermissions', userId],

  // Audit
  audit: () => [...queryKeys.all, 'audit'],
  auditLogs: (params?: any) => [...queryKeys.audit(), 'logs', params],
  auditLogsByUser: (userId: string, params?: any) => [...queryKeys.audit(), 'logs', 'user', userId, params],
  auditLogsByEntityType: (entityType: string, params?: any) => [...queryKeys.audit(), 'logs', 'entity', entityType, params],
};
