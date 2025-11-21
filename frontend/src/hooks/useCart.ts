import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuthState } from './useAuthState'
import API_ENDPOINTS from '@/config/api-endpoints'

export interface CartItem {
  id: string
  productId: string
  product: {
    id: string
    name: string
    price: number
    originalPrice?: number
    image?: string
    images?: string[]
    stock: number
  }
  quantity: number
  price: number
}

export interface Cart {
  id: string
  userId: string
  items: CartItem[]
  total: number
}

export function useCart() {
  const { isAuthenticated } = useAuthState()
  
  return useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.get<Cart>(API_ENDPOINTS.carts.get)
      return response.data
    },
    enabled: isAuthenticated, // Only fetch if authenticated
    retry: false, // Don't retry on 401
  })
}

export function useAddToCart() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ productId, quantity = 1 }: { productId: string; quantity?: number }) => {
      const response = await api.post<Cart>(API_ENDPOINTS.carts.addItem, {
        productId,
        quantity,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      const response = await api.patch<Cart>(API_ENDPOINTS.carts.updateItem(itemId), {
        quantity,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (itemId: string) => {
      const response = await api.delete<Cart>(API_ENDPOINTS.carts.removeItem(itemId))
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useClearCart() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await api.delete(API_ENDPOINTS.carts.clear)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

