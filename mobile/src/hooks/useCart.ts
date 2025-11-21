import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'
import { useAuth } from './useAuth'
import { analytics, EventType } from '../services/analytics'

export interface CartItem {
  id: string
  productId: string
  quantity: number
  price: number
  product: {
    id: string
    name: string
    image?: string
    images?: string[]
    categories?: string[]
  }
}

interface Cart {
  items: CartItem[]
  total: number
}

export function useCart() {
  const { isAuthenticated } = useAuth()

  return useQuery<Cart>({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.carts.get)
      return response.data
    },
    enabled: isAuthenticated,
  })
}

export function useAddToCart() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
      const response = await api.post(API_ENDPOINTS.carts.addItem, { productId, quantity })
      return response.data
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      analytics.trackCartAction(
        EventType.CART_ITEM_ADDED,
        variables.productId,
        variables.quantity,
        data?.total,
        user?.id
      )
    },
  })
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      const response = await api.patch(API_ENDPOINTS.carts.updateItem(itemId), { quantity })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (itemId: string) => {
      const response = await api.delete(API_ENDPOINTS.carts.removeItem(itemId))
      return response.data
    },
    onSuccess: (data, itemId) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      // Note: We don't have productId here, but we can track the removal
      analytics.trackCartAction(
        EventType.CART_ITEM_REMOVED,
        undefined,
        undefined,
        data?.total,
        user?.id
      )
    },
  })
}

