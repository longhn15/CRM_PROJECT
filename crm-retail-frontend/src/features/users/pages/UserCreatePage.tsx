import { Form, Input, Button, Card, Select, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useCreateUser } from '../hooks/useUsers'
import { useQuery } from '@tanstack/react-query'
import { ROUTES } from '@/common/constants/routes'
import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse } from '@/common/types/api'

export default function UserCreatePage() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const createUser = useCreateUser()

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: () => axiosClient.get<ApiResponse<{ id: number; code: string; name: string }[]>>('/roles').then(r => r.data.data!),
  })

  const onFinish = (values: Record<string, unknown>) => {
    createUser.mutate(values as never, {
      onSuccess: () => {
        message.success('Tạo người dùng thành công')
        navigate(ROUTES.USERS)
      },
    })
  }

  return (
    <Card title="Thêm người dùng" style={{ maxWidth: 560 }}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item label="Tên đăng nhập" name="username" rules={[{ required: true, min: 3, message: 'Tên đăng nhập tối thiểu 3 ký tự' }]}>
          <Input />
        </Form.Item>
        <Form.Item
          label="Mật khẩu"
          name="password"
          rules={[{ required: true, min: 8, message: 'Mật khẩu tối thiểu 8 ký tự' }]}
        >
          <Input.Password />
        </Form.Item>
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
          <Button type="primary" htmlType="submit" loading={createUser.isPending} style={{ marginRight: 8 }}>
            Lưu
          </Button>
          <Button onClick={() => navigate(ROUTES.USERS)}>Hủy</Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
