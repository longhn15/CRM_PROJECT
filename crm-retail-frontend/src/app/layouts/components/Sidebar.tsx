import { useState } from 'react'
import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  TeamOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  TagOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/common/constants/routes'
import { usePermission } from '@/common/hooks/usePermission'
import { PERMISSIONS } from '@/common/constants/permissions'

const { Sider } = Layout

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { can } = usePermission()

  const menuItems = [
    can(PERMISSIONS.DASHBOARD_VIEW) && {
      key: ROUTES.DASHBOARD,
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    can(PERMISSIONS.CUSTOMER_VIEW) && {
      key: ROUTES.CUSTOMERS,
      icon: <TeamOutlined />,
      label: 'Khách hàng',
    },
    can(PERMISSIONS.PRODUCT_VIEW) && {
      key: ROUTES.PRODUCTS,
      icon: <ShoppingOutlined />,
      label: 'Sản phẩm',
    },
    can(PERMISSIONS.ORDER_VIEW) && {
      key: ROUTES.ORDERS,
      icon: <FileTextOutlined />,
      label: 'Đơn hàng',
    },
    can(PERMISSIONS.PROMOTION_VIEW) && {
      key: ROUTES.PROMOTIONS,
      icon: <TagOutlined />,
      label: 'Khuyến mãi',
    },
    can(PERMISSIONS.USER_VIEW) && {
      key: ROUTES.USERS,
      icon: <UserOutlined />,
      label: 'Quản lý user',
    },
  ].filter(Boolean) as { key: string; icon: React.ReactNode; label: string }[]

  // Determine active menu key from current path
  const selectedKey = menuItems.find(item => location.pathname.startsWith(item.key))?.key ?? ''

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      style={{ overflow: 'auto', height: '100vh', position: 'sticky', top: 0, left: 0 }}
    >
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: collapsed ? 14 : 18,
        }}
      >
        {collapsed ? 'CRM' : 'CRM Retail'}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
      />
    </Sider>
  )
}
