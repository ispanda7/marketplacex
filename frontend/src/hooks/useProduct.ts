import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { Product } from './useProducts'
import API_ENDPOINTS from '@/config/api-endpoints'

export function useProduct(productId: string) {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const response = await api.get<Product>(API_ENDPOINTS.products.getById(productId))
      return response.data
    },
    enabled: !!productId,
  })
}

