import { useState } from 'react'
import { Table, Button, Input, Tag } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { usePromotions } from '../hooks/usePromotions'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import { formatCurrency, formatDate, DISCOUNT_TYPE_LABELS } from '@/common/utils/format'
import type { Promotion } from '@/common/types/promotion'
import dayjs from 'dayjs'

export default function PromotionListPage() {
  const navigate = useNavigate()
  const { can } = usePermission()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = usePromotions({ search: search || undefined, page, size: 20 })

  const columns = [
    { title: 'Mã', dataIndex: 'code', width: 140 },
    { title: 'Tên chương trình', dataIndex: 'name' },
    {
      title: 'Giảm',
      width: 150,
      render: (_: unknown, r: Promotion) =>
        r.discountType === 'PERCENT'
          ? `${r.discountValue}%`
          : formatCurrency(r.discountValue),
    },
    { title: 'Loại', dataIndex: 'discountType', width: 100, render: (t: string) => DISCOUNT_TYPE_LABELS[t as keyof typeof DISCOUNT_TYPE_LABELS] },
    { title: 'Từ ngày', dataIndex: 'startDate', width: 110, render: formatDate },
    { title: 'Đến ngày', dataIndex: 'endDate', width: 110, render: formatDate },
    {
      title: 'Trạng thái',
      width: 110,
      render: (_: unknown, r: Promotion) => {
        const now = dayjs()
        if (!r.active) return <Tag>Tắt</Tag>
        if (now.isBefore(dayjs(r.startDate))) return <Tag color="blue">Sắp diễn ra</Tag>
        if (now.isAfter(dayjs(r.endDate))) return <Tag color="default">Hết hạn</Tag>
        return <Tag color="green">Đang áp dụng</Tag>
      },
    },
    {
      title: 'Thao tác',
      width: 80,
      render: (_: unknown, record: Promotion) =>
        can(PERMISSIONS.PROMOTION_UPDATE) && (
          <Button size="small" icon={<EditOutlined />} onClick={() => navigate(ROUTES.PROMOTION_EDIT.replace(':id', String(record.id)))} />
        ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Input
          placeholder="Tìm mã hoặc tên chương trình..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
          style={{ width: 280 }}
          allowClear
        />
        {can(PERMISSIONS.PROMOTION_CREATE) && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(ROUTES.PROMOTION_CREATE)}>
            Tạo khuyến mãi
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
          showTotal: total => `Tổng ${total} chương trình`,
        }}
      />
    </div>
  )
}
