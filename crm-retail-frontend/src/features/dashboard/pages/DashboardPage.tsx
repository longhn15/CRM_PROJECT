import { useState } from 'react'
import { Row, Col, Card, Statistic, Table } from 'antd'
import {
  ShoppingCartOutlined, UserOutlined, ShopOutlined, DollarOutlined,
  ArrowUpOutlined, ArrowDownOutlined,
} from '@ant-design/icons'
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'
import { useDashboardSummary, useDashboardRevenue, useTopProducts, useTopCustomers } from '../hooks/useDashboard'
import { formatCurrency } from '@/common/utils/format'
import dayjs from 'dayjs'

export default function DashboardPage() {
  const [period] = useState({
    start: dayjs().subtract(29, 'day').format('YYYY-MM-DD'),
    end: dayjs().format('YYYY-MM-DD'),
  })

  const { data: summary } = useDashboardSummary()
  const { data: revenue } = useDashboardRevenue(period.start, period.end)
  const { data: topProducts } = useTopProducts(5)
  const { data: topCustomers } = useTopCustomers(5)

  const growthIcon = (g: number) =>
    g >= 0 ? <ArrowUpOutlined style={{ color: '#3f8600' }} /> : <ArrowDownOutlined style={{ color: '#cf1322' }} />

  const productColumns = [
    { title: '#', render: (_: unknown, __: unknown, i: number) => i + 1, width: 40 },
    { title: 'Sản phẩm', dataIndex: 'productName' },
    { title: 'SL bán', dataIndex: 'totalQuantity', width: 90 },
    { title: 'Doanh thu', dataIndex: 'totalRevenue', width: 120, render: formatCurrency },
  ]

  const customerColumns = [
    { title: '#', render: (_: unknown, __: unknown, i: number) => i + 1, width: 40 },
    { title: 'Khách hàng', dataIndex: 'customerName' },
    { title: 'Đơn hàng', dataIndex: 'totalOrders', width: 90 },
    { title: 'Chi tiêu', dataIndex: 'totalSpent', width: 120, render: formatCurrency },
  ]

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Doanh thu tháng này"
              value={summary?.totalRevenue ?? 0}
              formatter={v => formatCurrency(Number(v))}
              prefix={<DollarOutlined />}
              suffix={summary ? growthIcon(summary.revenueGrowth) : null}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Đơn hàng tháng này"
              value={summary?.totalOrders ?? 0}
              prefix={<ShoppingCartOutlined />}
              suffix={summary ? growthIcon(summary.orderGrowth) : null}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng khách hàng" value={summary?.totalCustomers ?? 0} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Sản phẩm đang bán" value={summary?.totalProducts ?? 0} prefix={<ShopOutlined />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="Doanh thu 30 ngày gần nhất">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={revenue ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={d => dayjs(d).format('DD/MM')} tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={v => `${(v / 1_000_000).toFixed(0)}M`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={l => dayjs(l).format('DD/MM/YYYY')} />
                <Line type="monotone" dataKey="revenue" stroke="#1677ff" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Top 5 sản phẩm bán chạy">
            <Table dataSource={topProducts ?? []} columns={productColumns} rowKey="productId" pagination={false} size="small" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Top 5 khách hàng chi tiêu nhiều nhất">
            <Table dataSource={topCustomers ?? []} columns={customerColumns} rowKey="customerId" pagination={false} size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
