import { useEffect } from 'react'
import { Form, Input, Select, Button, Card, DatePicker, message, Spin } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { useCustomer, useUpdateCustomer } from '../hooks/useCustomers'
import { ROUTES } from '@/common/constants/routes'
import dayjs from 'dayjs'

export default function CustomerEditPage() {
  const { id } = useParams<{ id: string }>()
  const customerId = Number(id)
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const { data: customer, isLoading } = useCustomer(customerId)
  const updateCustomer = useUpdateCustomer(customerId)

  useEffect(() => {
    if (customer) {
      form.setFieldsValue({
        ...customer,
        dateOfBirth: customer.dateOfBirth ? dayjs(customer.dateOfBirth) : null,
      })
    }
  }, [customer, form])

  const handleSubmit = async (values: any) => {
    const payload = {
      ...values,
      dateOfBirth: values.dateOfBirth ? dayjs(values.dateOfBirth).format('YYYY-MM-DD') : undefined,
    }
    try {
      await updateCustomer.mutateAsync(payload)
      navigate(ROUTES.CUSTOMER_DETAIL.replace(':id', String(customerId)))
    } catch (err: any) {
      message.error(err.response?.data?.message ?? 'Có lỗi xảy ra')
    }
  }

  if (isLoading) return <Spin />

  return (
    <Card title="Cập nhật khách hàng" style={{ maxWidth: 720 }}>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          label="Họ tên"
          name="fullName"
          rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Số điện thoại" name="phone">
          <Input />
        </Form.Item>
        <Form.Item label="Email" name="email" rules={[{ type: 'email', message: 'Email không hợp lệ' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Giới tính" name="gender">
          <Select
            allowClear
            options={[
              { value: 'MALE', label: 'Nam' },
              { value: 'FEMALE', label: 'Nữ' },
              { value: 'OTHER', label: 'Khác' },
            ]}
          />
        </Form.Item>
        <Form.Item label="Ngày sinh" name="dateOfBirth">
          <DatePicker style={{ width: '100%' }} disabledDate={d => d.isAfter(dayjs())} />
        </Form.Item>
        <Form.Item label="Địa chỉ" name="address">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={updateCustomer.isPending}>
            Cập nhật
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={() => navigate(-1)}>
            Hủy
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
