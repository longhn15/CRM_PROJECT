import { useEffect } from 'react'
import { Form, Input, InputNumber, Select, Button, Card, message, Spin } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { useProduct, useUpdateProduct, useCategories } from '../hooks/useProducts'
import { ROUTES } from '@/common/constants/routes'

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const { data: product, isLoading } = useProduct(Number(id))
  const { data: categories } = useCategories()
  const updateProduct = useUpdateProduct(Number(id))

  useEffect(() => {
    if (product) {
      form.setFieldsValue({
        name: product.name,
        categoryId: product.categoryId,
        sku: product.sku,
        unit: product.unit,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        stockQuantity: product.stockQuantity,
        description: product.description,
      })
    }
  }, [product, form])

  const onFinish = (values: Record<string, unknown>) => {
    updateProduct.mutate(values as never, {
      onSuccess: () => {
        message.success('Cập nhật sản phẩm thành công')
        navigate(ROUTES.PRODUCTS)
      },
    })
  }

  if (isLoading) return <Spin />

  return (
    <Card title="Chỉnh sửa sản phẩm" style={{ maxWidth: 700 }}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item label="Tên sản phẩm" name="name" rules={[{ required: true, message: 'Nhập tên sản phẩm' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Danh mục" name="categoryId" rules={[{ required: true, message: 'Chọn danh mục' }]}>
          <Select options={categories?.map(c => ({ value: c.id, label: c.name }))} />
        </Form.Item>
        <Form.Item label="Mã SKU" name="sku" rules={[{ required: true, message: 'Nhập mã SKU' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Đơn vị" name="unit" rules={[{ required: true, message: 'Nhập đơn vị' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Giá gốc" name="costPrice" rules={[{ required: true, message: 'Nhập giá gốc' }]}>
          <InputNumber min={0} style={{ width: '100%' }} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
        </Form.Item>
        <Form.Item label="Giá bán" name="sellingPrice" rules={[{ required: true, message: 'Nhập giá bán' }]}>
          <InputNumber min={1} style={{ width: '100%' }} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
        </Form.Item>
        <Form.Item label="Tồn kho" name="stockQuantity">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Mô tả" name="description">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={updateProduct.isPending} style={{ marginRight: 8 }}>
            Lưu
          </Button>
          <Button onClick={() => navigate(ROUTES.PRODUCTS)}>Hủy</Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
