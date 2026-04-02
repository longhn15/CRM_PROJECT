import { Layout, Dropdown, Avatar, Space, Typography } from 'antd'
import { UserOutlined, LogoutOutlined, DownOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/common/hooks/useAuth'
import { ROUTES } from '@/common/constants/routes'
import axiosClient from '@/common/api/axiosClient'

const { Header } = Layout
const { Text } = Typography

export default function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await axiosClient.post('/auth/logout')
    } finally {
      logout()
      navigate(ROUTES.LOGIN)
    }
  }

  const menuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      onClick: handleLogout,
      danger: true,
    },
  ]

  return (
    <Header
      style={{
        background: '#fff',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        boxShadow: '0 1px 4px rgba(0,21,41,0.08)',
      }}
    >
      <Dropdown menu={{ items: menuItems }} placement="bottomRight">
        <Space style={{ cursor: 'pointer' }}>
          <Avatar icon={<UserOutlined />} />
          <Text>{user?.fullName ?? user?.username}</Text>
          <DownOutlined style={{ fontSize: 12 }} />
        </Space>
      </Dropdown>
    </Header>
  )
}
