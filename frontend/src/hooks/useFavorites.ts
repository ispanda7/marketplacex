import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { Product } from './useProducts'
import { useAuthState } from './useAuthState'
import API_ENDPOINTS from '@/config/api-endpoints'

interface FavoritesResponse {
  data: Product[]
  total: number
}

export function useFavorites() {
  const { isAuthenticated } = useAuthState()
  
  return useQuery({
    queryKey: ['favorites'],
    queryFn: async () => {
      const response = await api.get<FavoritesResponse>(API_ENDPOINTS.favorites.list)
      return response.data
    },
    enabled: isAuthenticated, // Only fetch if authenticated
    retry: false, // Don't retry on 401
  })
}

export function useAddFavorite() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await api.post(API_ENDPOINTS.favorites.add(productId))
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
  })
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await api.delete(API_ENDPOINTS.favorites.remove(productId))
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
  })
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ productId, isFavorite }: { productId: string; isFavorite: boolean }) => {
      try {
        if (isFavorite) {
          const response = await api.delete(API_ENDPOINTS.favorites.remove(productId))
          return response.data
        } else {
          const response = await api.post(API_ENDPOINTS.favorites.add(productId))
          return response.data
        }
      } catch (error: any) {
        // Provide more helpful error messages
        const errorMessage = error.response?.data?.message || error.message || 'Failed to toggle favorite'
        throw new Error(errorMessage)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
  })
}

