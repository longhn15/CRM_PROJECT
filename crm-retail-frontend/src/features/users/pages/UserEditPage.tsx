import { useEffect } from 'react'
import { Form, Input, Button, Card, Select, message, Spin } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { useUser, useUpdateUser } from '../hooks/useUsers'
import { useQuery } from '@tanstack/react-query'
import { ROUTES } from '@/common/constants/routes'
import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse } from '@/common/types/api'

export default function UserEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const { data: user, isLoading } = useUser(Number(id))
  const updateUser = useUpdateUser()

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: () => axiosClient.get<ApiResponse<{ id: number; code: string; name: string }[]>>('/roles').then(r => r.data.data!),
  })

  useEffect(() => {
    if (user) {
      const role = roles?.find(r => r.code === user.role)
      form.setFieldsValue({ fullName: user.fullName, email: user.email, phone: user.phone, roleId: role?.id })
    }
  }, [user, roles, form])

  const onFinish = (values: Record<string, unknown>) => {
    updateUser.mutate({ id: Number(id), data: values as never }, {
      onSuccess: () => {
        message.success('Cập nhật người dùng thành công')
        navigate(ROUTES.USERS)
      },
    })
  }

  if (isLoading) return <Spin />

  return (
    <Card title="Chỉnh sửa người dùng" style={{ maxWidth: 560 }}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item label="Họ tên" name="fullName" rules={[{ required: true, message: 'Nhập họ tên' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Số điện thoại" name="phone">
          <Input />
        </Form.Item>
        <Form.Item label="Vai trò" name="roleId" rules={[{ required: true, message: 'Chọn vai trò' }]}>
          <Select options={roles?.map(r => ({ value: r.id, label: r.name }))} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={updateUser.isPending} style={{ marginRight: 8 }}>
            Lưu
          </Button>
          <Button onClick={() => navigate(ROUTES.USERS)}>Hủy</Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
