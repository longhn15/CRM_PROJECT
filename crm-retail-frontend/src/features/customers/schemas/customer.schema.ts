import { z } from 'zod'

export const customerSchema = z.object({
  fullName: z.string().min(1, 'Họ tên là bắt buộc').max(150),
  phone: z.string().optional(),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().max(255).optional(),
})

export type CustomerFormValues = z.infer<typeof customerSchema>
