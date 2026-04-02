import { useAuthStore } from '@/app/store/auth.store'
import { hasPermission, hasAnyPermission } from '@/common/utils/permission'
import type { PermissionCode } from '@/common/constants/permissions'

/**
 * Hook to check if the current user has specific permissions.
 */
export const usePermission = () => {
  const user = useAuthStore(state => state.user)
  const permissions = user?.permissions ?? []

  return {
    can: (permission: PermissionCode) => hasPermission(permissions, permission),
    canAny: (permissionList: PermissionCode[]) => hasAnyPermission(permissions, permissionList),
  }
}
