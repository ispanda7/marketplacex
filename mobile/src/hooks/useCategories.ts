import { useQuery } from '@tanstack/react-query'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'

export interface Category {
  id: string
  name: string
  slug: string
  image?: string
  description?: string
}

interface CategoriesResponse {
  data: Category[]
  total: number
}

export function useCategories(activeOnly: boolean = false) {
  return useQuery<CategoriesResponse>({
    queryKey: ['categories', activeOnly],
    queryFn: async () => {
      const params = activeOnly ? '?active=true' : ''
      const response = await api.get(`${API_ENDPOINTS.categories.list}${params}`)
      
      console.log('Categories API Response:', {
        status: response.status,
        data: response.data,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        hasData: !!response.data?.data,
        dataLength: response.data?.data?.length || response.data?.length || 0,
        rawData: JSON.stringify(response.data).substring(0, 200),
      })
      
      // Backend returns Category[] directly, not { data: Category[], total: number }
      // Handle different response formats
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length,
        }
      }
      
      // If response.data has a data property (for consistency with other endpoints)
      if (response.data?.data && Array.isArray(response.data.data)) {
        return {
          data: response.data.data,
          total: response.data.total || response.data.data.length,
        }
      }
      
      // Default: return empty array if structure is unexpected
      console.warn('Unexpected categories response format:', response.data)
      return {
        data: [],
        total: 0,
      }
    },
  })
}

