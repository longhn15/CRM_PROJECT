import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import AppHeader from './components/Header'

const { Content } = Layout

/**
 * Main authenticated app layout with sidebar and header.
 */
export default function MainLayout() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <Layout>
        <AppHeader />
        <Content style={{ padding: 24, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
