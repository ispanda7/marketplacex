import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuthState } from './useAuthState'
import API_ENDPOINTS from '@/config/api-endpoints'

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export interface OrderItem {
  id: string
  productId: string
  product: {
    id: string
    name: string
    price: number
    originalPrice?: number
    image?: string
    images?: string[]
  }
  quantity: number
  price: number
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  sellerId: string
  subtotal: number
  shippingFee: number
  discount: number
  total: number
  status: OrderStatus
  shippingAddress?: {
    name: string
    phone: string
    address: string
    district: string
    province: string
    postalCode: string
  }
  trackingNumber?: string
  notes?: string
  items: OrderItem[]
  createdAt: string
  updatedAt: string
}

export interface CreateOrderDto {
  shippingAddress: {
    name: string
    phone: string
    address: string
    district: string
    province: string
    postalCode: string
  }
  shippingFee?: number
  discount?: number
  notes?: string
}

export function useOrders() {
  const { isAuthenticated } = useAuthState()

  return useQuery<Order[], Error>({
    queryKey: ['orders'],
    queryFn: async () => {
      const response = await api.get<Order[]>(API_ENDPOINTS.orders.list)
      return response.data
    },
    enabled: isAuthenticated,
    retry: false,
  })
}

export function useOrder(orderId: string) {
  const { isAuthenticated } = useAuthState()

  return useQuery<Order, Error>({
    queryKey: ['orders', orderId],
    queryFn: async () => {
      const response = await api.get<Order>(API_ENDPOINTS.orders.getById(orderId))
      return response.data
    },
    enabled: isAuthenticated && !!orderId,
    retry: false,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation<Order, Error, CreateOrderDto>({
    mutationFn: async (data: CreateOrderDto) => {
      const response = await api.post<Order>(API_ENDPOINTS.orders.create, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation<Order, Error, string>({
    mutationFn: async (orderId: string) => {
      const response = await api.patch<Order>(API_ENDPOINTS.orders.cancel(orderId))
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export function getOrderStatusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: 'รอดำเนินการ',
    [OrderStatus.CONFIRMED]: 'ยืนยันแล้ว',
    [OrderStatus.PROCESSING]: 'กำลังจัดเตรียม',
    [OrderStatus.SHIPPED]: 'จัดส่งแล้ว',
    [OrderStatus.DELIVERED]: 'จัดส่งสำเร็จ',
    [OrderStatus.CANCELLED]: 'ยกเลิก',
    [OrderStatus.REFUNDED]: 'คืนเงินแล้ว',
  }
  return labels[status] || status
}

export function getOrderStatusColor(status: OrderStatus): string {
  const colors: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
    [OrderStatus.PROCESSING]: 'bg-purple-100 text-purple-800',
    [OrderStatus.SHIPPED]: 'bg-indigo-100 text-indigo-800',
    [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
    [OrderStatus.REFUNDED]: 'bg-gray-100 text-gray-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}
