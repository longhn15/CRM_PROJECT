import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/app/store/auth.store'
import { ROUTES } from '@/common/constants/routes'
import { hasPermission } from '@/common/utils/permission'
import type { PermissionCode } from '@/common/constants/permissions'
import { Result, Button } from 'antd'

interface Props {
  permission: PermissionCode
  children: React.ReactNode
}

/**
 * Renders children only if the authenticated user has the required permission.
 * Displays a 403 component otherwise.
 */
export default function PermissionRoute({ permission, children }: Props) {
  const user = useAuthStore(state => state.user)

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (!hasPermission(user.permissions, permission)) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="Bạn không có quyền truy cập trang này."
        extra={
          <Button type="primary" href={ROUTES.DASHBOARD}>
            Về Dashboard
          </Button>
        }
      />
    )
  }

  return <>{children}</>
}
