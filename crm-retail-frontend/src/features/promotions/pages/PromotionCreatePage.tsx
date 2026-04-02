import { Form, Input, InputNumber, Select, Switch, Button, Card, DatePicker, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useCreatePromotion } from '../hooks/usePromotions'
import { ROUTES } from '@/common/constants/routes'
import dayjs from 'dayjs'

export default function PromotionCreatePage() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const create = useCreatePromotion()

  const onFinish = (values: Record<string, unknown>) => {
    const payload = {
      ...values,
      startDate: dayjs(values.startDate as string).format('YYYY-MM-DD'),
      endDate: dayjs(values.endDate as string).format('YYYY-MM-DD'),
      active: values.active ?? true,
    }
    create.mutate(payload as never, {
      onSuccess: () => {
        message.success('Tạo khuyến mãi thành công')
        navigate(ROUTES.PROMOTIONS)
      },
    })
  }

  return (
    <Card title="Tạo chương trình khuyến mãi" style={{ maxWidth: 640 }}>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ active: true, discountType: 'PERCENT' }}>
        <Form.Item label="Tên chương trình" name="name" rules={[{ required: true, message: 'Nhập tên' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Mã khuyến mãi" name="code" rules={[{ required: true, message: 'Nhập mã' }]}>
          <Input style={{ textTransform: 'uppercase' }} />
        </Form.Item>
        <Form.Item label="Loại giảm giá" name="discountType" rules={[{ required: true }]}>
          <Select options={[{ value: 'PERCENT', label: 'Phần trăm (%)' }, { value: 'FIXED', label: 'Số tiền (đ)' }]} />
        </Form.Item>
        <Form.Item label="Giá trị giảm" name="discountValue" rules={[{ required: true, message: 'Nhập giá trị' }]}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Đơn hàng tối thiểu (đ)" name="minOrderAmount">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Ngày bắt đầu" name="startDate" rules={[{ required: true, message: 'Chọn ngày' }]}>
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>
        <Form.Item label="Ngày kết thúc" name="endDate" rules={[{ required: true, message: 'Chọn ngày' }]}>
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>
        <Form.Item label="Kích hoạt" name="active" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={create.isPending} style={{ marginRight: 8 }}>Lưu</Button>
          <Button onClick={() => navigate(ROUTES.PROMOTIONS)}>Hủy</Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
