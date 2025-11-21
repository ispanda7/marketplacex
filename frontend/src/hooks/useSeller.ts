import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import API_ENDPOINTS from '@/config/api-endpoints'
import { useAuthState } from './useAuthState'

export interface Seller {
  id: string
  shopName: string
  description?: string
  logo?: string
  banner?: string
  rating: number
  totalSales: number
  isActive: boolean
  userId: string
  user?: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
  products?: any[]
  orders?: any[]
  createdAt: string
  updatedAt: string
}

export interface CreateSellerDto {
  shopName: string
  description?: string
  logo?: string
  banner?: string
}

export interface UpdateSellerDto {
  shopName?: string
  description?: string
  logo?: string
  banner?: string
}

/**
 * Get current seller profile
 */
export function useSeller() {
  const { isAuthenticated } = useAuthState()

  return useQuery({
    queryKey: ['seller', 'me'],
    queryFn: async () => {
      const response = await api.get<Seller>(`${API_ENDPOINTS.sellers.list}/me`)
      return response.data
    },
    enabled: isAuthenticated,
    retry: false,
  })
}

/**
 * Get seller by ID
 */
export function useSellerById(id: string) {
  return useQuery({
    queryKey: ['seller', id],
    queryFn: async () => {
      const response = await api.get<Seller>(API_ENDPOINTS.sellers.getById(id))
      return response.data
    },
    enabled: !!id,
  })
}

/**
 * Create seller profile
 */
export function useCreateSeller() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateSellerDto) => {
      const response = await api.post<Seller>(API_ENDPOINTS.sellers.create, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller'] })
    },
  })
}

/**
 * Update seller profile
 */
export function useUpdateSeller() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateSellerDto }) => {
      const response = await api.patch<Seller>(API_ENDPOINTS.sellers.update(id), data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller'] })
    },
  })
}

