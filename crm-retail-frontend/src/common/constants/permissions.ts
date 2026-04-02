/**
 * Permission codes matching the backend permission.code values.
 * Used for PermissionRoute and conditional UI rendering.
 */
export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard:view',

  CUSTOMER_VIEW: 'customer:view',
  CUSTOMER_CREATE: 'customer:create',
  CUSTOMER_UPDATE: 'customer:update',
  CUSTOMER_CHANGE_STATUS: 'customer:change_status',
  CUSTOMER_DELETE: 'customer:delete',

  PRODUCT_VIEW: 'product:view',
  PRODUCT_CREATE: 'product:create',
  PRODUCT_UPDATE: 'product:update',
  PRODUCT_CHANGE_STATUS: 'product:change_status',

  CATEGORY_VIEW: 'category:view',
  CATEGORY_CREATE: 'category:create',

  ORDER_VIEW: 'order:view',
  ORDER_CREATE: 'order:create',
  ORDER_UPDATE: 'order:update',
  ORDER_CONFIRM: 'order:confirm',
  ORDER_PAY: 'order:pay',
  ORDER_CANCEL: 'order:cancel',

  PROMOTION_VIEW: 'promotion:view',
  PROMOTION_CREATE: 'promotion:create',
  PROMOTION_UPDATE: 'promotion:update',
  PROMOTION_CHANGE_STATUS: 'promotion:change_status',

  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_UPDATE: 'user:update',
  USER_CHANGE_STATUS: 'user:change_status',

  ROLE_VIEW: 'role:view',
  PERMISSION_VIEW: 'permission:view',
} as const

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
