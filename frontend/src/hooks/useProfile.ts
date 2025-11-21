import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuthState } from './useAuthState'
import API_ENDPOINTS from '@/config/api-endpoints'

export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  avatar?: string
  role: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface UpdateProfileData {
  firstName?: string
  lastName?: string
  phone?: string
  avatar?: string
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
}

export function useProfile() {
  const { isAuthenticated } = useAuthState()
  
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await api.get<UserProfile>(API_ENDPOINTS.users.me)
      return response.data
    },
    enabled: isAuthenticated,
    retry: false,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateProfileData) => {
      const response = await api.patch<UserProfile>(API_ENDPOINTS.users.updateProfile, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: ChangePasswordData) => {
      await api.post(API_ENDPOINTS.users.changePassword, data)
    },
  })
}

