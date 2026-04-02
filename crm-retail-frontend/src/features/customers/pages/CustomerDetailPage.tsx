import { Button, Card, Descriptions, Spin, Tag } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { useCustomer } from '../hooks/useCustomers'
import { ROUTES } from '@/common/constants/routes'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import { formatDate, formatDateTime } from '@/common/utils/format'

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const customerId = Number(id)
  const navigate = useNavigate()
  const { can } = usePermission()
  const { data: customer, isLoading } = useCustomer(customerId)

  if (isLoading) return <Spin />
  if (!customer) return null

  return (
    <Card
      title={`Khách hàng: ${customer.fullName}`}
      extra={
        can(PERMISSIONS.CUSTOMER_UPDATE) && (
          <Button type="primary" onClick={() => navigate(ROUTES.CUSTOMER_EDIT.replace(':id', String(customer.id)))}>
            Chỉnh sửa
          </Button>
        )
      }
    >
      <Descriptions bordered column={2} labelStyle={{ fontWeight: 500 }}>
        <Descriptions.Item label="Mã KH">{customer.customerCode}</Descriptions.Item>
        <Descriptions.Item label="Họ tên">{customer.fullName}</Descriptions.Item>
        <Descriptions.Item label="Điện thoại">{customer.phone ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="Email">{customer.email ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="Giới tính">{customer.gender ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="Ngày sinh">{formatDate(customer.dateOfBirth)}</Descriptions.Item>
        <Descriptions.Item label="Địa chỉ" span={2}>{customer.address ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="Trạng thái">
          <Tag color={customer.status === 'ACTIVE' ? 'green' : 'default'}>
            {customer.status === 'ACTIVE' ? 'Hoạt động' : 'Vô hiệu'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Ngày tạo">{formatDateTime(customer.createdAt)}</Descriptions.Item>
        <Descriptions.Item label="Người tạo">{customer.createdByName}</Descriptions.Item>
        <Descriptions.Item label="Cập nhật lúc">{formatDateTime(customer.updatedAt)}</Descriptions.Item>
      </Descriptions>
    </Card>
  )
}
