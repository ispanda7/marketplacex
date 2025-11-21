import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import API_ENDPOINTS from '@/config/api-endpoints'

export function useUploadAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post<{ avatar: string; message: string }>(
        API_ENDPOINTS.users.uploadAvatar,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )
      return response.data
    },
    onSuccess: () => {
      // Invalidate user profile query to refetch with new avatar
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}

