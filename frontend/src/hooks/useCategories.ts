import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import API_ENDPOINTS from '@/config/api-endpoints'

export interface Category {
  id: string
  slug: string
  name: string
  nameEn?: string
  description?: string
  image?: string
  icon?: string
  displayOrder: number
  isActive: boolean
  productCount: number
  createdAt: string
  updatedAt: string
}

export function useCategories(activeOnly: boolean = true) {
  return useQuery<Category[]>({
    queryKey: ['categories', activeOnly],
    queryFn: async () => {
      const response = await api.get<Category[]>(
        `${API_ENDPOINTS.categories.list}${activeOnly ? '?activeOnly=true' : ''}`
      )
      return response.data
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useCategory(id: string) {
  return useQuery<Category>({
    queryKey: ['category', id],
    queryFn: async () => {
      const response = await api.get<Category>(API_ENDPOINTS.categories.getById(id))
      return response.data
    },
    enabled: !!id,
  })
}

export function useCategoryBySlug(slug: string) {
  return useQuery<Category>({
    queryKey: ['category', 'slug', slug],
    queryFn: async () => {
      const response = await api.get<Category>(API_ENDPOINTS.categories.getBySlug(slug))
      return response.data
    },
    enabled: !!slug,
  })
}

