import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'
import { useAuth } from './useAuth'
import { Product } from './useProducts'
import { analytics, EventType } from '../services/analytics'

interface FavoriteItem {
  id: string
  productId: string
  product: Product
  createdAt: string
}

export function useFavorites() {
  const { isAuthenticated } = useAuth()

  return useQuery<FavoriteItem[]>({
    queryKey: ['favorites'],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.favorites.list)
      // Backend returns { data: FavoriteItem[], total: number }
      return response.data?.data || response.data || []
    },
    enabled: isAuthenticated,
  })
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ productId, isFavorite, productName }: { productId: string; isFavorite: boolean; productName?: string }) => {
      if (isFavorite) {
        await api.delete(API_ENDPOINTS.favorites.remove(productId))
      } else {
        await api.post(API_ENDPOINTS.favorites.add(productId))
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      analytics.trackFavorite(
        variables.isFavorite ? EventType.FAVORITE_REMOVED : EventType.FAVORITE_ADDED,
        variables.productId,
        variables.productName,
        user?.id
      )
    },
  })
}

