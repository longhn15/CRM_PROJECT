export const queryKeys = {
  all: ['query'],
  
  // Auth
  auth: () => [...queryKeys.all, 'auth'],
  authMe: () => [...queryKeys.auth(), 'me'],
  
  // Customers
  customers: () => [...queryKeys.all, 'customers'],
  customersList: (params?: any) => [...queryKeys.customers(), 'list', params],
  customerDetail: (id: string) => [...queryKeys.customers(), 'detail', id],
  
  // Catalog
  catalog: () => [...queryKeys.all, 'catalog'],

  // Products
  products: () => [...queryKeys.catalog(), 'products'],
  productsList: (params?: any) => [...queryKeys.products(), 'list', params],
  productDetail: (id: string) => [...queryKeys.products(), 'detail', id],

  // Categories
  categories: () => [...queryKeys.catalog(), 'categories'],
  categoriesList: (params?: any) => [...queryKeys.categories(), 'list', params],
  categoryDetail: (id: string) => [...queryKeys.categories(), 'detail', id],
  categoriesCounts: () => [...queryKeys.categories(), 'counts'],
  categoriesParents: () => [...queryKeys.categories(), 'parents'],
  categoriesActive: () => [...queryKeys.categories(), 'active'],
  
  // Units
  units: () => [...queryKeys.catalog(), 'units'],
  unitsList: (params?: any) => [...queryKeys.units(), 'list', params],
  unitDetail: (id: string) => [...queryKeys.units(), 'detail', id],
  
  // Brands
  brands: () => [...queryKeys.catalog(), 'brands'],
  brandsList: (params?: any) => [...queryKeys.brands(), 'list', params],
  brandDetail: (id: string) => [...queryKeys.brands(), 'detail', id],
  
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
  storeVariantPrices: (storeId: string, variantId: string) => [...queryKeys.stores(), 'variant-prices', storeId, variantId],
  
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
  permissionsList: (params?: any) => [...queryKeys.permissions(), 'list', params],
  permissionDetail: (id: string) => [...queryKeys.permissions(), 'detail', id],
  permissionMatrix: () => [...queryKeys.permissions(), 'matrix'],
  userPermissions: (userId: string, params?: any) => [...queryKeys.iam(), 'userPermissions', userId, params],

  // Users
  users: () => [...queryKeys.iam(), 'users'],
  usersList: (params?: any) => [...queryKeys.users(), 'list', params],
  userDetail: (id: string) => [...queryKeys.users(), 'detail', id],
  userStatistics: () => [...queryKeys.users(), 'statistics'],
  userDepartments: () => [...queryKeys.users(), 'departments'],

  // Modules
  modules: () => [...queryKeys.iam(), 'modules'],
  modulesList: (params?: any) => [...queryKeys.modules(), 'list', params],
  moduleDetail: (id: string) => [...queryKeys.modules(), 'detail', id],
  modulesCounts: () => [...queryKeys.modules(), 'counts'],

  // Resources
  resources: () => [...queryKeys.iam(), 'resources'],
  resourcesList: (params?: any) => [...queryKeys.resources(), 'list', params],
  resourceDetail: (id: string) => [...queryKeys.resources(), 'detail', id],
  resourcesCounts: () => [...queryKeys.resources(), 'counts'],
  
  // Actions
  actions: () => [...queryKeys.iam(), 'actions'],
  actionsList: (params?: any) => [...queryKeys.actions(), 'list', params],
  actionDetail: (id: string) => [...queryKeys.actions(), 'detail', id],

  // Staffs
  staffs: () => [...queryKeys.all, 'staffs'],
  staffsList: (params?: any) => [...queryKeys.staffs(), 'list', params],
  staffDetail: (id: string) => [...queryKeys.staffs(), 'detail', id],

  // Audit
  audit: () => [...queryKeys.all, 'audit'],
  auditLogs: (params?: any) => [...queryKeys.audit(), 'logs', params],
  auditLogsByUser: (userId: string, params?: any) => [...queryKeys.audit(), 'logs', 'user', userId, params],
  auditLogsByEntityType: (entityType: string, params?: any) => [...queryKeys.audit(), 'logs', 'entity', entityType, params],

  // Store Assignments
  storeAssignments: () => [...queryKeys.all, 'storeAssignments'],
  storeAssignmentsByStore: (storeId: string) => [...queryKeys.storeAssignments(), 'store', storeId],
  storeAssignmentsList: (params?: any) => [...queryKeys.storeAssignments(), 'list', params],

  // Store Variants
  storeVariants: () => [...queryKeys.all, 'storeVariants'],
  storeVariantsList: (params?: any) => [...queryKeys.storeVariants(), 'list', params],

  // Procurement
  procurement: () => [...queryKeys.all, 'procurement'],
  suppliers: () => [...queryKeys.procurement(), 'suppliers'],
  suppliersList: (params?: any) => [...queryKeys.suppliers(), 'list', params],
  supplierDetail: (id: string) => [...queryKeys.suppliers(), 'detail', id],
  purchaseOrders: () => [...queryKeys.procurement(), 'purchaseOrders'],
  purchaseOrdersList: (params?: any) => [...queryKeys.purchaseOrders(), 'list', params],
  purchaseOrderDetail: (id: string) => [...queryKeys.purchaseOrders(), 'detail', id],
};


