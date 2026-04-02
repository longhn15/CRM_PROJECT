import { useState } from 'react'
import { Table, Button, Input, Select, Space, Tag } from 'antd'
import { PlusOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useOrders } from '../hooks/useOrders'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/common/utils/format'
import type { Order } from '@/common/types/order'

export default function OrderListPage() {
  const navigate = useNavigate()
  const { can } = usePermission()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string | undefined>()
  const [page, setPage] = useState(0)

  const { data, isLoading } = useOrders({ search: search || undefined, status, page, size: 20 })

  const columns = [
    { title: 'Mã đơn', dataIndex: 'orderCode', width: 160 },
    { title: 'Khách hàng', dataIndex: 'customerName', width: 180 },
    { title: 'Tổng tiền', dataIndex: 'finalAmount', width: 140, render: formatCurrency },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 120,
      render: (s: string) => (
        <Tag color={ORDER_STATUS_COLORS[s as keyof typeof ORDER_STATUS_COLORS]}>
          {ORDER_STATUS_LABELS[s as keyof typeof ORDER_STATUS_LABELS] ?? s}
        </Tag>
      ),
    },
    { title: 'Ngày tạo', dataIndex: 'createdAt', width: 160, render: formatDateTime },
    {
      title: 'Thao tác',
      width: 80,
      render: (_: unknown, record: Order) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(ROUTES.ORDER_DETAIL.replace(':id', String(record.id)))} />
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space>
          <Input
            placeholder="Tìm mã đơn, tên KH..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            style={{ width: 250 }}
            allowClear
          />
          <Select
            placeholder="Trạng thái"
            style={{ width: 140 }}
            allowClear
            value={status}
            onChange={v => { setStatus(v); setPage(0) }}
            options={Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))}
          />
        </Space>
        {can(PERMISSIONS.ORDER_CREATE) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(ROUTES.ORDER_CREATE)}>
            Tạo đơn hàng
          </Button>
        )}
      </div>
      <Table
        dataSource={data?.content ?? []}
        columns={columns}
        rowKey="id"
        loading={isLoading}
        pagination={{
          current: page + 1,
          pageSize: 20,
          total: data?.totalElements ?? 0,
          onChange: p => setPage(p - 1),
          showTotal: total => `Tổng ${total} đơn hàng`,
        }}
      />
    </div>
  )
}
