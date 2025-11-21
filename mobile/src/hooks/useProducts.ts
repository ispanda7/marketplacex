import { useQuery } from '@tanstack/react-query'
import api from '../api/client'
import API_ENDPOINTS from '../config/api-endpoints'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  image?: string
  images?: string[]
  stock: number
  rating?: number
  reviewCount?: number
  categoryId?: string
  sellerId?: string
}

interface ProductsResponse {
  data: Product[]
  total: number
  page: number
  limit: number
}

interface UseProductsOptions {
  category?: string
  search?: string
  sortBy?: 'newest' | 'popular' | 'rating' | 'price-asc' | 'price-desc'
  limit?: number
  page?: number
}

export function useProducts(options: UseProductsOptions = {}) {
  return useQuery<ProductsResponse>({
    queryKey: ['products', options],
    queryFn: async () => {
      try {
        const params = new URLSearchParams()
        if (options.category) params.append('category', options.category)
        if (options.search) params.append('search', options.search)
        if (options.sortBy) params.append('sortBy', options.sortBy)
        if (options.limit) params.append('limit', options.limit.toString())
        if (options.page) params.append('page', options.page.toString())

        const url = `${API_ENDPOINTS.products.list}?${params.toString()}`
        console.log('Fetching products from:', url)
        
        const response = await api.get(url)
        console.log('Products response:', {
          status: response.status,
          hasData: !!response.data,
          dataType: typeof response.data,
          dataKeys: response.data ? Object.keys(response.data) : [],
          dataLength: response.data?.data?.length || 0,
        })
        
        // Parse products to ensure prices are numbers
        const parseProduct = (product: Product): Product => ({
          ...product,
          price: typeof product.price === 'number' 
            ? product.price 
            : parseFloat(String(product.price || 0)) || 0,
          originalPrice: product.originalPrice 
            ? (typeof product.originalPrice === 'number' 
                ? product.originalPrice 
                : parseFloat(String(product.originalPrice || 0)) || 0)
            : undefined,
        })
        
        // Handle different response structures
        if (Array.isArray(response.data)) {
          // If response is directly an array, wrap it
          return {
            data: response.data.map(parseProduct),
            total: response.data.length,
            page: 1,
            limit: options.limit || 20,
          }
        }
        
        // If response has data property
        if (response.data?.data && Array.isArray(response.data.data)) {
          return {
            ...response.data,
            data: response.data.data.map(parseProduct),
          }
        }
        
        return response.data
      } catch (error: any) {
        console.error('Error fetching products:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        })
        throw error
      }
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 2,
    retryDelay: 1000,
  })
}

export function useProduct(productId: string) {
  return useQuery<Product>({
    queryKey: ['product', productId],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.products.getById(productId))
      return response.data
    },
    enabled: !!productId,
  })
}

interface HomeFeedResponse {
  newProducts: Product[]
  topSellers: Product[]
  flashSale: Product[]
}

export function useHomeFeed() {
  return useQuery<HomeFeedResponse>({
    queryKey: ['products', 'home-feed'],
    queryFn: async () => {
      const response = await api.get(API_ENDPOINTS.products.homeFeed)
      console.log('Home Feed Response:', response.data)
      
      // Ensure prices are properly parsed
      const parseProducts = (products: Product[] = []) => {
        return products.map((product) => ({
          ...product,
          price: typeof product.price === 'number' 
            ? product.price 
            : parseFloat(String(product.price || 0)) || 0,
          originalPrice: product.originalPrice 
            ? (typeof product.originalPrice === 'number' 
                ? product.originalPrice 
                : parseFloat(String(product.originalPrice || 0)) || 0)
            : undefined,
        }))
      }
      
      const data = response.data || {}
      return {
        newProducts: parseProducts(data.newProducts),
        topSellers: parseProducts(data.topSellers),
        flashSale: parseProducts(data.flashSale),
      }
    },
    refetchOnMount: true,
    staleTime: 0,
  })
}

