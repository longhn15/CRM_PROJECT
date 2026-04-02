import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi, type CreateUserDto, type UpdateUserDto } from '../api/user.api'
import type { PageParams } from '@/common/types/api'

const keys = {
  list: (p: object) => ['users', 'list', p] as const,
  detail: (id: number) => ['users', 'detail', id] as const,
}

export function useUsers(params: PageParams & { search?: string; status?: string }) {
  return useQuery({ queryKey: keys.list(params), queryFn: () => userApi.getList(params) })
}

export function useUser(id: number) {
  return useQuery({ queryKey: keys.detail(id), queryFn: () => userApi.getById(id), enabled: !!id })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateUserDto) => userApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users', 'list'] }),
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserDto }) => userApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['users', 'list'] })
      qc.invalidateQueries({ queryKey: keys.detail(id) })
    },
  })
}

export function useChangeUserStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => userApi.changeStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users', 'list'] }),
  })
}
