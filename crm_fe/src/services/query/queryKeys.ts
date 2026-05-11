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
};
