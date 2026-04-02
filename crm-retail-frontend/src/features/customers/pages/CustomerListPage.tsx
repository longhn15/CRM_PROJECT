import { useState } from 'react'
import { Table, Button, Input, Select, Space, Tag, Popconfirm } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useCustomers, useChangeCustomerStatus } from '../hooks/useCustomers'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import { formatDateTime } from '@/common/utils/format'
import type { Customer } from '@/common/types/customer'

export default function CustomerListPage() {
  const navigate = useNavigate()
  const { can } = usePermission()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string | undefined>()
  const [page, setPage] = useState(0)

  const { data, isLoading } = useCustomers({ search: search || undefined, status, page, size: 20 })
  const changeStatus = useChangeCustomerStatus()

  const columns = [
    { title: 'Mã KH', dataIndex: 'customerCode', width: 130 },
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      render: (name: string, record: Customer) => (
        <a onClick={() => navigate(ROUTES.CUSTOMER_DETAIL.replace(':id', String(record.id)))}>
          {name}
        </a>
      ),
    },
    { title: 'Điện thoại', dataIndex: 'phone', width: 130 },
    { title: 'Email', dataIndex: 'email', width: 200 },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 120,
      render: (s: string) => (
        <Tag color={s === 'ACTIVE' ? 'green' : 'default'}>{s === 'ACTIVE' ? 'Hoạt động' : 'Vô hiệu'}</Tag>
      ),
    },
    { title: 'Ngày tạo', dataIndex: 'createdAt', width: 160, render: formatDateTime },
    {
      title: 'Thao tác',
      width: 160,
      render: (_: unknown, record: Customer) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(ROUTES.CUSTOMER_DETAIL.replace(':id', String(record.id)))}
          />
          {can(PERMISSIONS.CUSTOMER_UPDATE) && (
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => navigate(ROUTES.CUSTOMER_EDIT.replace(':id', String(record.id)))}
            />
          )}
          {can(PERMISSIONS.CUSTOMER_CHANGE_STATUS) && (
            <Popconfirm
              title={`${record.status === 'ACTIVE' ? 'Vô hiệu hóa' : 'Kích hoạt'} khách hàng?`}
              onConfirm={() =>
                changeStatus.mutate({ id: record.id, status: record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })
              }
            >
              <Button size="small" danger={record.status === 'ACTIVE'}>
                {record.status === 'ACTIVE' ? 'Vô hiệu' : 'Kích hoạt'}
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Space>
          <Input
            placeholder="Tìm theo tên, phone, email..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            style={{ width: 280 }}
            allowClear
          />
          <Select
            placeholder="Trạng thái"
            style={{ width: 130 }}
            allowClear
            value={status}
            onChange={v => { setStatus(v); setPage(0) }}
            options={[
              { value: 'ACTIVE', label: 'Hoạt động' },
              { value: 'INACTIVE', label: 'Vô hiệu' },
            ]}
          />
        </Space>
        {can(PERMISSIONS.CUSTOMER_CREATE) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(ROUTES.CUSTOMER_CREATE)}>
            Thêm khách hàng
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
          showSizeChanger: false,
          showTotal: total => `Tổng ${total} khách hàng`,
        }}
      />
    </div>
  )
}
