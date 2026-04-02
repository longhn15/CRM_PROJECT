export interface Customer {
  id: number
  customerCode: string
  fullName: string
  phone?: string
  email?: string
  gender?: string
  dateOfBirth?: string
  address?: string
  status: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

export interface CreateCustomerRequest {
  fullName: string
  phone?: string
  email?: string
  gender?: string
  dateOfBirth?: string
  address?: string
}

export type UpdateCustomerRequest = Partial<CreateCustomerRequest>

export interface CustomerFilter {
  search?: string
  status?: string
  page?: number
  size?: number
}
