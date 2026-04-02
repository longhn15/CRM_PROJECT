import { useEffect } from 'react'
import { Form, Input, InputNumber, Select, Switch, Button, Card, DatePicker, message, Spin } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { usePromotion, useUpdatePromotion } from '../hooks/usePromotions'
import { ROUTES } from '@/common/constants/routes'
import dayjs from 'dayjs'

export default function PromotionEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const { data: promo, isLoading } = usePromotion(Number(id))
  const update = useUpdatePromotion()

  useEffect(() => {
    if (promo) {
      form.setFieldsValue({
        name: promo.name,
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        minOrderAmount: promo.minOrderAmount,
        startDate: dayjs(promo.startDate),
        endDate: dayjs(promo.endDate),
        active: promo.active,
      })
    }
  }, [promo, form])

  const onFinish = (values: Record<string, unknown>) => {
    const payload = {
      ...values,
      startDate: dayjs(values.startDate as string).format('YYYY-MM-DD'),
      endDate: dayjs(values.endDate as string).format('YYYY-MM-DD'),
    }
    update.mutate({ id: Number(id), data: payload as never }, {
      onSuccess: () => {
        message.success('Cập nhật thành công')
        navigate(ROUTES.PROMOTIONS)
      },
    })
  }

  if (isLoading) return <Spin />

  return (
    <Card title="Chỉnh sửa khuyến mãi" style={{ maxWidth: 640 }}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item label="Tên chương trình" name="name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Mã khuyến mãi" name="code" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Loại giảm giá" name="discountType" rules={[{ required: true }]}>
          <Select options={[{ value: 'PERCENT', label: 'Phần trăm (%)' }, { value: 'FIXED', label: 'Số tiền (đ)' }]} />
        </Form.Item>
        <Form.Item label="Giá trị giảm" name="discountValue" rules={[{ required: true }]}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Đơn hàng tối thiểu (đ)" name="minOrderAmount">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Ngày bắt đầu" name="startDate" rules={[{ required: true }]}>
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>
        <Form.Item label="Ngày kết thúc" name="endDate" rules={[{ required: true }]}>
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>
        <Form.Item label="Kích hoạt" name="active" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={update.isPending} style={{ marginRight: 8 }}>Lưu</Button>
          <Button onClick={() => navigate(ROUTES.PROMOTIONS)}>Hủy</Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
