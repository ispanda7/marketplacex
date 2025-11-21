import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'
import { useAuth } from './useAuth'

export interface Address {
  id: string
  name: string
  phone: string
  address: string
  district: string
  province: string
  postalCode: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateAddressDto {
  name: string
  phone: string
  address: string
  district: string
  province: string
  postalCode: string
  isDefault?: boolean
}

export interface UpdateAddressDto extends Partial<CreateAddressDto> {}

export function useAddresses() {
  const { isAuthenticated } = useAuth()

  return useQuery<Address[]>({
    queryKey: ['addresses'],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.addresses.list)
      return response.data || []
    },
    enabled: isAuthenticated,
  })
}

export function useAddress(addressId: string) {
  const { isAuthenticated } = useAuth()

  return useQuery<Address>({
    queryKey: ['address', addressId],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.addresses.getById(addressId))
      return response.data
    },
    enabled: isAuthenticated && !!addressId,
  })
}

export function useCreateAddress() {
  const queryClient = useQueryClient()

  return useMutation<Address, Error, CreateAddressDto>({
    mutationFn: async (addressData: CreateAddressDto) => {
      const response = await api.post(API_ENDPOINTS.addresses.create, addressData)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
  })
}

export function useUpdateAddress() {
  const queryClient = useQueryClient()

  return useMutation<Address, Error, { id: string; data: UpdateAddressDto }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.patch(API_ENDPOINTS.addresses.update(id), data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
  })
}

export function useDeleteAddress() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: async (addressId: string) => {
      await api.delete(API_ENDPOINTS.addresses.delete(addressId))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
  })
}

export function useSetDefaultAddress() {
  const queryClient = useQueryClient()

  return useMutation<Address, Error, string>({
    mutationFn: async (addressId: string) => {
      const response = await api.post(API_ENDPOINTS.addresses.setDefault(addressId))
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
  })
}
