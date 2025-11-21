import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'
import { useAuth } from './useAuth'

export interface OrderItem {
  id: string
  productId: string
  product: {
    id: string
    name: string
    image?: string
    images?: string[]
  }
  quantity: number
  price: number
}

export interface Order {
  id: string
  orderNumber?: string
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  items: OrderItem[]
  total: number
  shippingAddress?: string
  trackingNumber?: string
  createdAt: string
  updatedAt: string
}

export interface ShippingAddress {
  name: string
  phone: string
  address: string
  district: string
  province: string
  postalCode: string
}

export interface CreateOrderDto {
  shippingAddress: ShippingAddress
  shippingFee: number
  discount?: number
  notes?: string
}

export function useOrders() {
  const { isAuthenticated } = useAuth()

  return useQuery<Order[]>({
    queryKey: ['orders'],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.orders.list)
      // Backend returns { data: Order[], total: number }
      return response.data?.data || response.data || []
    },
    enabled: isAuthenticated,
  })
}

export function useOrder(orderId: string) {
  const { isAuthenticated } = useAuth()

  return useQuery<Order>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.orders.getById(orderId))
      return response.data
    },
    enabled: isAuthenticated && !!orderId,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation<Order, Error, CreateOrderDto>({
    mutationFn: async (orderData: CreateOrderDto) => {
      const response = await api.post(API_ENDPOINTS.orders.create, orderData)
      return response.data
    },
    onSuccess: () => {
      // Invalidate orders list and cart
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation<Order, Error, string>({
    mutationFn: async (orderId: string) => {
      const response = await api.post(API_ENDPOINTS.orders.cancel(orderId))
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
