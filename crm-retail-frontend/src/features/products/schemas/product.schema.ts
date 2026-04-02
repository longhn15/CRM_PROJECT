import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(1, 'Tên sản phẩm không được trống').max(200),
  categoryId: z.number({ required_error: 'Chọn danh mục' }),
  sku: z.string().min(1, 'Mã SKU không được trống').max(100),
  unit: z.string().min(1, 'Đơn vị không được trống').max(50),
  costPrice: z.number({ required_error: 'Nhập giá gốc' }).nonnegative(),
  sellingPrice: z.number({ required_error: 'Nhập giá bán' }).positive(),
  stockQuantity: z.number().int().nonnegative().default(0),
  description: z.string().optional(),
})

export type ProductFormValues = z.infer<typeof productSchema>
