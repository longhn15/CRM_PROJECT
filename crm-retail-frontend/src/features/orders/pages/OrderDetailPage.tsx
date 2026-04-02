import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Card, Descriptions, Table, Tag, Button, Space, Timeline,
  Modal, Input, Spin, message, Row, Col,
} from 'antd'
import { useOrder, useOrderHistories, useConfirmOrder, usePayOrder, useCancelOrder } from '../hooks/useOrders'
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/common/utils/format'
import { PERMISSIONS } from '@/common/constants/permissions'
import { usePermission } from '@/common/hooks/usePermission'
import type { OrderItem } from '@/common/types/order'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { can } = usePermission()
  const orderId = Number(id)

  const { data: order, isLoading } = useOrder(orderId)
  const { data: histories } = useOrderHistories(orderId)
  const confirm = useConfirmOrder()
  const pay = usePayOrder()
  const cancel = useCancelOrder()

  const [cancelModal, setCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  if (isLoading) return <Spin />
  if (!order) return null

  const columns = [
    { title: 'Sản phẩm', dataIndex: 'productName' },
    { title: 'SKU', dataIndex: 'sku', width: 110 },
    { title: 'Đơn giá', dataIndex: 'unitPrice', width: 130, render: formatCurrency },
    { title: 'SL', dataIndex: 'quantity', width: 80 },
    { title: 'Thành tiền', width: 130, render: (_: unknown, r: OrderItem) => formatCurrency(r.unitPrice * r.quantity) },
  ]

  return (
    <Row gutter={16}>
      <Col span={16}>
        <Card
          title={`Đơn hàng ${order.orderCode}`}
          extra={
            <Space>
              {order.status === 'DRAFT' && can(PERMISSIONS.ORDER_UPDATE) && (
                <Button type="primary" onClick={() => confirm.mutate(orderId, { onSuccess: () => message.success('Xác nhận thành công') })}>
                  Xác nhận
                </Button>
              )}
              {order.status === 'CONFIRMED' && can(PERMISSIONS.ORDER_UPDATE) && (
                <Button type="primary" onClick={() => pay.mutate(orderId, { onSuccess: () => message.success('Thanh toán thành công') })}>
                  Thanh toán
                </Button>
              )}
              {order.status !== 'PAID' && order.status !== 'CANCELLED' && can(PERMISSIONS.ORDER_UPDATE) && (
                <Button danger onClick={() => setCancelModal(true)}>Hủy đơn</Button>
              )}
            </Space>
          }
        >
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="Trạng thái">
              <Tag color={ORDER_STATUS_COLORS[order.status as keyof typeof ORDER_STATUS_COLORS]}>
                {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS]}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tạo">{formatDateTime(order.createdAt)}</Descriptions.Item>
            <Descriptions.Item label="Khách hàng">{order.customerName}</Descriptions.Item>
            <Descriptions.Item label="Tạm tính">{formatCurrency(order.subtotal)}</Descriptions.Item>
            <Descriptions.Item label="Giảm giá">{formatCurrency(order.discountAmount)}</Descriptions.Item>
            <Descriptions.Item label="Tổng cộng"><strong>{formatCurrency(order.finalAmount)}</strong></Descriptions.Item>
            {order.note && <Descriptions.Item label="Ghi chú" span={2}>{order.note}</Descriptions.Item>}
          </Descriptions>

          <Table
            style={{ marginTop: 16 }}
            dataSource={order.items}
            columns={columns}
            rowKey="id"
            pagination={false}
            size="small"
          />
        </Card>
      </Col>

      <Col span={8}>
        <Card title="Lịch sử trạng thái">
          <Timeline
            items={histories?.map(h => ({
              color: ORDER_STATUS_COLORS[h.toStatus as keyof typeof ORDER_STATUS_COLORS],
              children: (
                <>
                  <div><strong>{ORDER_STATUS_LABELS[h.toStatus as keyof typeof ORDER_STATUS_LABELS] ?? h.toStatus}</strong></div>
                  {h.note && <div style={{ fontSize: 12, color: '#666' }}>{h.note}</div>}
                  <div style={{ fontSize: 12, color: '#999' }}>{formatDateTime(h.createdAt)}</div>
                </>
              ),
            }))}
          />
        </Card>
      </Col>

      <Modal
        title="Hủy đơn hàng"
        open={cancelModal}
        onOk={() => {
          if (!cancelReason.trim()) { message.warning('Nhập lý do hủy'); return }
          cancel.mutate({ id: orderId, reason: cancelReason }, {
            onSuccess: () => { message.success('Đã hủy đơn'); setCancelModal(false) },
          })
        }}
        onCancel={() => setCancelModal(false)}
        confirmLoading={cancel.isPending}
      >
        <Input.TextArea rows={3} placeholder="Lý do hủy..." value={cancelReason} onChange={e => setCancelReason(e.target.value)} />
      </Modal>
    </Row>
  )
}
