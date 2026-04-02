import type { PermissionCode } from '@/common/constants/permissions'

/**
 * Checks if a user's permission list contains a specific required permission.
 */
export const hasPermission = (
  permissions: string[],
  required: PermissionCode
): boolean => permissions.includes(required)

/**
 * Checks if the user has any of the listed permissions.
 */
export const hasAnyPermission = (
  permissions: string[],
  required: PermissionCode[]
): boolean => required.some(p => permissions.includes(p))
