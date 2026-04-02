import { Form, Input, Select, Button, Card, DatePicker, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useCreateCustomer } from '../hooks/useCustomers'
import { ROUTES } from '@/common/constants/routes'
import type { CreateCustomerRequest } from '@/common/types/customer'
import dayjs from 'dayjs'

export default function CustomerCreatePage() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const createCustomer = useCreateCustomer()

  const handleSubmit = async (values: any) => {
    const payload: CreateCustomerRequest = {
      ...values,
      dateOfBirth: values.dateOfBirth ? dayjs(values.dateOfBirth).format('YYYY-MM-DD') : undefined,
    }
    try {
      await createCustomer.mutateAsync(payload)
      navigate(ROUTES.CUSTOMERS)
    } catch (err: any) {
      message.error(err.response?.data?.message ?? 'Có lỗi xảy ra')
    }
  }

  return (
    <Card title="Thêm khách hàng mới" style={{ maxWidth: 720 }}>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          label="Họ tên"
          name="fullName"
          rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
        >
          <Input placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item label="Số điện thoại" name="phone">
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[{ type: 'email', message: 'Email không hợp lệ' }]}
        >
          <Input placeholder="Nhập email" />
        </Form.Item>

        <Form.Item label="Giới tính" name="gender">
          <Select
            placeholder="Chọn giới tính"
            allowClear
            options={[
              { value: 'MALE', label: 'Nam' },
              { value: 'FEMALE', label: 'Nữ' },
              { value: 'OTHER', label: 'Khác' },
            ]}
          />
        </Form.Item>

        <Form.Item label="Ngày sinh" name="dateOfBirth">
          <DatePicker
            style={{ width: '100%' }}
            placeholder="Chọn ngày sinh"
            disabledDate={d => d.isAfter(dayjs())}
          />
        </Form.Item>

        <Form.Item label="Địa chỉ" name="address">
          <Input.TextArea rows={2} placeholder="Nhập địa chỉ" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={createCustomer.isPending}>
            Lưu khách hàng
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate(ROUTES.CUSTOMERS)}>
            Hủy
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
