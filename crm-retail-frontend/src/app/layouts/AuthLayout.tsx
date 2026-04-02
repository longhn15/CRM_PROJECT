import { Outlet } from 'react-router-dom'
import { Layout } from 'antd'

/**
 * Minimal layout for public pages such as Login.
 */
export default function AuthLayout() {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Layout.Content
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <Outlet />
      </Layout.Content>
    </Layout>
  )
}
