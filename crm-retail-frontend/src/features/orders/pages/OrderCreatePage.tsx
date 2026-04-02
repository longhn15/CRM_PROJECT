import { useState } from 'react'
import {
  Form, Input, Button, Card, Select, InputNumber, Table, Space,
  Divider, message, Row, Col, Typography,
} from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useCreateOrder } from '../hooks/useOrders'
import { useQuery } from '@tanstack/react-query'
import { customerApi } from '@/features/customers/api/customer.api'
import { productApi } from '@/features/products/api/product.api'
import { promotionApi } from '@/features/promotions/api/promotion.api'
import { ROUTES } from '@/common/constants/routes'
import { formatCurrency } from '@/common/utils/format'

const { Text } = Typography

interface OrderItemRow {
  productId: number
  productName: string
  sku: string
  unitPrice: number
  quantity: number
}

export default function OrderCreatePage() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [items, setItems] = useState<OrderItemRow[]>([])
  const [promotionCode, setPromotionCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [promotionId, setPromotionId] = useState<number | undefined>()
  const createOrder = useCreateOrder()

  const { data: customersPage } = useQuery({
    queryKey: ['customers', 'list', {}],
    queryFn: () => customerApi.getAll({ page: 0, size: 100 }).then(r => r.data.data!),
  })

  const { data: productsPage } = useQuery({
    queryKey: ['products', 'list', {}],
    queryFn: () => productApi.getAll({ page: 0, size: 200, status: 'ACTIVE' }).then(r => r.data.data!),
  })

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  const finalAmount = Math.max(0, subtotal - discount)

  const handleAddItem = (productId: number) => {
    const prod = productsPage?.content.find(p => p.id === productId)
    if (!prod) return
    setItems(prev => {
      const ex = prev.find(i => i.productId === productId)
      if (ex) return prev.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { productId: prod.id, productName: prod.name, sku: prod.sku, unitPrice: prod.sellingPrice, quantity: 1 }]
    })
  }

  const handleApplyPromotion = async () => {
    if (!promotionCode.trim()) return
    try {
      const res = await promotionApi.validate({ code: promotionCode, subtotal })
      setDiscount(res.discountAmount)
      setPromotionId(res.promotionId)
      message.success(`Áp dụng mã giảm giá: -${formatCurrency(res.discountAmount)}`)
    } catch {
      message.error('Mã không hợp lệ hoặc không đủ điều kiện')
    }
  }

  const onFinish = (values: { customerId: number; note?: string }) => {
    if (items.length === 0) { message.warning('Thêm ít nhất 1 sản phẩm'); return }
    createOrder.mutate(
      {
        customerId: values.customerId,
        note: values.note,
        promotionId,
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })),
      },
      {
        onSuccess: (order) => {
          message.success('Tạo đơn hàng thành công')
          navigate(ROUTES.ORDER_DETAIL.replace(':id', String(order.id)))
        },
      }
    )
  }

  const columns = [
    { title: 'Sản phẩm', dataIndex: 'productName' },
    { title: 'SKU', dataIndex: 'sku', width: 110 },
    { title: 'Đơn giá', dataIndex: 'unitPrice', width: 120, render: formatCurrency },
    {
      title: 'SL',
      dataIndex: 'quantity',
      width: 90,
      render: (q: number, r: OrderItemRow) => (
        <InputNumber
          min={1}
          value={q}
          onChange={v => setItems(prev => prev.map(i => i.productId === r.productId ? { ...i, quantity: v ?? 1 } : i))}
          size="small"
        />
      ),
    },
    {
      title: 'Thành tiền',
      width: 120,
      render: (_: unknown, r: OrderItemRow) => formatCurrency(r.unitPrice * r.quantity),
    },
    {
      title: '',
      width: 40,
      render: (_: unknown, r: OrderItemRow) => (
        <Button size="small" icon={<DeleteOutlined />} danger onClick={() => setItems(prev => prev.filter(i => i.productId !== r.productId))} />
      ),
    },
  ]

  return (
    <Row gutter={16}>
      <Col span={16}>
        <Card title="Thông tin đơn hàng">
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item label="Khách hàng" name="customerId" rules={[{ required: true, message: 'Chọn khách hàng' }]}>
              <Select
                showSearch
                filterOption={(input, opt) => (opt?.label as string ?? '').toLowerCase().includes(input.toLowerCase())}
                options={customersPage?.content.map(c => ({ value: c.id, label: `${c.fullName} - ${c.phone}` }))}
              />
            </Form.Item>
            <Form.Item label="Ghi chú" name="note">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Divider>Sản phẩm</Divider>
            <Select
              placeholder="Thêm sản phẩm..."
              showSearch
              filterOption={(input, opt) => (opt?.label as string ?? '').toLowerCase().includes(input.toLowerCase())}
              options={productsPage?.content.map(p => ({ value: p.id, label: `${p.name} - ${formatCurrency(p.sellingPrice)}` }))}
              onChange={handleAddItem}
              value={undefined}
              style={{ width: '100%', marginBottom: 12 }}
              suffixIcon={<PlusOutlined />}
            />
            <Table dataSource={items} columns={columns} rowKey="productId" pagination={false} size="small" />
            <Form.Item style={{ marginTop: 16 }}>
              <Button type="primary" htmlType="submit" loading={createOrder.isPending}>
                Tạo đơn hàng
              </Button>
              <Button style={{ marginLeft: 8 }} onClick={() => navigate(ROUTES.ORDERS)}>Hủy</Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
      <Col span={8}>
        <Card title="Thanh toán">
          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text>Tạm tính:</Text><Text>{formatCurrency(subtotal)}</Text>
            </div>
            <Space.Compact style={{ width: '100%' }}>
              <Input placeholder="Mã khuyến mãi" value={promotionCode} onChange={e => setPromotionCode(e.target.value)} />
              <Button onClick={handleApplyPromotion}>Áp dụng</Button>
            </Space.Compact>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="success">Giảm giá:</Text><Text type="success">-{formatCurrency(discount)}</Text>
              </div>
            )}
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text strong>Tổng cộng:</Text><Text strong>{formatCurrency(finalAmount)}</Text>
            </div>
          </Space>
        </Card>
      </Col>
    </Row>
  )
}
