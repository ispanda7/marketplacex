import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import API_ENDPOINTS from '@/config/api-endpoints'

export interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  images?: string[]
  rating?: number
  reviewCount?: number
  stock?: number
  sales?: number
  sold?: number // Legacy field, use sales instead
  description?: string
  categories?: string[]
  status?: string
  sellerId?: string
  isNew?: boolean
  isHot?: boolean
}

export interface ProductsResponse {
  data: Product[]
  total: number
  page: number
  limit: number
  totalPages: number
}

interface UseProductsParams {
  search?: string
  category?: string
  page?: number
  limit?: number
  sortBy?: string
  minPrice?: number
  maxPrice?: number
  status?: string
}

export function useProducts(params: UseProductsParams = {}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams()
      
      if (params.search) queryParams.append('search', params.search)
      if (params.category) queryParams.append('category', params.category)
      if (params.page) queryParams.append('page', String(params.page))
      if (params.limit) queryParams.append('limit', String(params.limit))
      if (params.sortBy) queryParams.append('sortBy', params.sortBy)
      if (params.minPrice) queryParams.append('minPrice', String(params.minPrice))
      if (params.maxPrice) queryParams.append('maxPrice', String(params.maxPrice))
      if (params.status) queryParams.append('status', params.status)

      const response = await api.get<ProductsResponse>(
        `${API_ENDPOINTS.products.list}?${queryParams.toString()}`
      )
      return response.data
    },
    enabled: true, // Always enabled, will handle empty results
  })
}

