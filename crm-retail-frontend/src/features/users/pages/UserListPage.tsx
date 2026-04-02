import { useState } from 'react'
import { Table, Button, Input, Select, Space, Tag, Popconfirm, message } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useUsers, useChangeUserStatus } from '../hooks/useUsers'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import { formatDateTime } from '@/common/utils/format'
import type { UserDto } from '../api/user.api'

const STATUS_LABELS: Record<string, string> = { ACTIVE: 'Hoạt động', INACTIVE: 'Tắt', LOCKED: 'Khóa' }
const STATUS_COLORS: Record<string, string> = { ACTIVE: 'green', INACTIVE: 'default', LOCKED: 'red' }

export default function UserListPage() {
  const navigate = useNavigate()
  const { can } = usePermission()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string | undefined>()
  const [page, setPage] = useState(0)

  const { data, isLoading } = useUsers({ search: search || undefined, status, page, size: 20 })
  const changeStatus = useChangeUserStatus()

  const columns = [
    { title: 'Tài khoản', dataIndex: 'username', width: 140 },
    { title: 'Họ tên', dataIndex: 'fullName' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Vai trò', dataIndex: 'role', width: 100 },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      render: (s: string) => <Tag color={STATUS_COLORS[s] ?? 'default'}>{STATUS_LABELS[s] ?? s}</Tag>,
    },
    { title: 'Ngày tạo', dataIndex: 'createdAt', width: 160, render: formatDateTime },
    {
      title: 'Thao tác',
      width: 140,
      render: (_: unknown, record: UserDto) => (
        <Space>
          {can(PERMISSIONS.USER_UPDATE) && (
            <Button size="small" icon={<EditOutlined />} onClick={() => navigate(ROUTES.USER_EDIT.replace(':id', String(record.id)))} />
          )}
          {can(PERMISSIONS.USER_CHANGE_STATUS) && record.status !== 'LOCKED' && (
            <Popconfirm
              title={`${record.status === 'ACTIVE' ? 'Tắt' : 'Kích hoạt'} người dùng?`}
              onConfirm={() =>
                changeStatus.mutate(
                  { id: record.id, status: record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' },
                  { onSuccess: () => message.success('Cập nhật trạng thái thành công') }
                )
              }
            >
              <Button size="small" danger={record.status === 'ACTIVE'}>
                {record.status === 'ACTIVE' ? 'Tắt' : 'Bật'}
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
            placeholder="Tìm tài khoản, họ tên..."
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
            options={Object.entries(STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))}
          />
        </Space>
        {can(PERMISSIONS.USER_CREATE) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(ROUTES.USER_CREATE)}>
            Thêm người dùng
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
          showTotal: total => `Tổng ${total} người dùng`,
        }}
      />
    </div>
  )
}
