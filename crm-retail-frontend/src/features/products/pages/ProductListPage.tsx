import { useState } from 'react'
import { Table, Button, Input, Select, Space, Tag, Popconfirm } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useProducts, useCategories } from '../hooks/useProducts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productApi } from '../api/product.api'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import { formatCurrency } from '@/common/utils/format'
import type { Product } from '@/common/types/product'
import { message } from 'antd'

export default function ProductListPage() {
  const navigate = useNavigate()
  const { can } = usePermission()
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<number | undefined>()
  const [status, setStatus] = useState<string | undefined>()
  const [page, setPage] = useState(0)

  const { data, isLoading } = useProducts({ search: search || undefined, categoryId, status, page, size: 20 })
  const { data: categories } = useCategories()

  const qc = useQueryClient()
  const changeStatus = useMutation({
    mutationFn: ({ id, s }: { id: number; s: string }) => productApi.changeStatus(id, s),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products', 'list'] })
      message.success('Cập nhật trạng thái thành công')
    },
  })

  const columns = [
    { title: 'SKU', dataIndex: 'sku', width: 120 },
    { title: 'Tên sản phẩm', dataIndex: 'name' },
    { title: 'Danh mục', dataIndex: 'categoryName', width: 150 },
    { title: 'Giá bán', dataIndex: 'sellingPrice', width: 130, render: formatCurrency },
    { title: 'Tồn kho', dataIndex: 'stockQuantity', width: 100 },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      render: (s: string) => <Tag color={s === 'ACTIVE' ? 'green' : 'default'}>{s === 'ACTIVE' ? 'Đang bán' : 'Ngừng'}</Tag>,
    },
    {
      title: 'Thao tác',
      width: 140,
      render: (_: unknown, record: Product) => (
        <Space>
          {can(PERMISSIONS.PRODUCT_UPDATE) && (
            <Button size="small" icon={<EditOutlined />} onClick={() => navigate(ROUTES.PRODUCT_EDIT.replace(':id', String(record.id)))} />
          )}
          {can(PERMISSIONS.PRODUCT_CHANGE_STATUS) && (
            <Popconfirm
              title={`${record.status === 'ACTIVE' ? 'Ngừng bán' : 'Kích hoạt'} sản phẩm?`}
              onConfirm={() => changeStatus.mutate({ id: record.id, s: record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })}
            >
              <Button size="small" danger={record.status === 'ACTIVE'}>
                {record.status === 'ACTIVE' ? 'Ngừng' : 'Bán lại'}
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
            placeholder="Tìm theo tên, SKU..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            style={{ width: 250 }}
            allowClear
          />
          <Select
            placeholder="Danh mục"
            style={{ width: 160 }}
            allowClear
            value={categoryId}
            onChange={v => { setCategoryId(v); setPage(0) }}
            options={categories?.map(c => ({ value: c.id, label: c.name }))}
          />
          <Select
            placeholder="Trạng thái"
            style={{ width: 130 }}
            allowClear
            value={status}
            onChange={v => { setStatus(v); setPage(0) }}
            options={[
              { value: 'ACTIVE', label: 'Đang bán' },
              { value: 'INACTIVE', label: 'Ngừng bán' },
            ]}
          />
        </Space>
        {can(PERMISSIONS.PRODUCT_CREATE) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(ROUTES.PRODUCT_CREATE)}>
            Thêm sản phẩm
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
          showTotal: total => `Tổng ${total} sản phẩm`,
        }}
      />
    </div>
  )
}
