'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import API_ENDPOINTS from '@/config/api-endpoints'
import {
  Search,
  Filter,
  Calendar,
  Loader2,
  AlertCircle,
  BarChart3,
  RefreshCw,
} from 'lucide-react'

interface Event {
  id: string
  index: string
  type: string
  timestamp: string
  userId?: string
  query?: string
  productId?: string
  productName?: string
  error?: any
  method?: string
  path?: string
  statusCode?: number
  [key: string]: any
}

export default function AdminEventsPage() {
  const [filters, setFilters] = useState({
    eventType: '',
    userId: '',
    startDate: '',
    endDate: '',
    query: '',
    limit: 50,
    offset: 0,
  })

  const { data, isLoading, error, refetch } = useQuery<{ total: number; events: Event[] }>({
    queryKey: ['admin-events', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.eventType) params.append('eventType', filters.eventType)
      if (filters.userId) params.append('userId', filters.userId)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.query) params.append('query', filters.query)
      params.append('limit', String(filters.limit))
      params.append('offset', String(filters.offset))

      const response = await api.get(`${API_ENDPOINTS.analytics.track.replace('/track', '/events')}?${params.toString()}`)
      return response.data
    },
    retry: false,
  })

  const { data: stats } = useQuery({
    queryKey: ['admin-events-stats'],
    queryFn: async () => {
      const response = await api.get(`${API_ENDPOINTS.analytics.track.replace('/track', '/events/stats')}?days=7`)
      return response.data
    },
  })

  const handleFilterChange = (key: string, value: string | number) => {
    setFilters((prev) => ({ ...prev, [key]: value, offset: 0 }))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('th-TH')
  }

  const getEventTypeColor = (type: string) => {
    if (type.includes('error')) return 'bg-red-100 text-red-800'
    if (type.includes('search')) return 'bg-blue-100 text-blue-800'
    if (type.includes('product')) return 'bg-green-100 text-green-800'
    if (type.includes('order')) return 'bg-purple-100 text-purple-800'
    if (type.includes('api')) return 'bg-yellow-100 text-yellow-800'
    return 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <BarChart3 className="w-8 h-8 mr-3 text-[var(--primary)]" />
          Events Log Viewer
        </h1>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {stats.eventTypes?.slice(0, 4).map((stat: any, index: number) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="text-2xl font-bold text-[var(--primary)]">{stat.doc_count}</div>
              <div className="text-sm text-gray-600 truncate">{stat.key}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <Filter className="w-5 h-5 mr-2" />
          Filters
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
            <select
              value={filters.eventType}
              onChange={(e) => handleFilterChange('eventType', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              <option value="">All Types</option>
              <option value="search.performed">Search Performed</option>
              <option value="product.viewed">Product Viewed</option>
              <option value="user.login">User Login</option>
              <option value="order.created">Order Created</option>
              <option value="error.occurred">Error Occurred</option>
              <option value="api.request">API Request</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">User ID</label>
            <input
              type="text"
              value={filters.userId}
              onChange={(e) => handleFilterChange('userId', e.target.value)}
              placeholder="Filter by User ID"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Query</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                placeholder="Search events..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Limit</label>
            <input
              type="number"
              value={filters.limit}
              onChange={(e) => handleFilterChange('limit', parseInt(e.target.value) || 50)}
              min="1"
              max="1000"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
          <p className="ml-2 text-gray-600">กำลังโหลด events...</p>
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-500 mb-4">เกิดข้อผิดพลาด: {(error as any)?.message}</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
          >
            ลองใหม่
          </button>
        </div>
      ) : (
        <>
          <div className="mb-4 text-gray-600">
            พบทั้งหมด <strong>{data?.total || 0}</strong> events
          </div>

          <div className="space-y-4">
            {data?.events?.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getEventTypeColor(
                          event.type,
                        )}`}
                      >
                        {event.type}
                      </span>
                      <span className="text-sm text-gray-500">{event.index}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 mb-2">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(event.timestamp)}
                    </div>
                    {event.userId && (
                      <div className="text-sm text-gray-600 mb-2">
                        User ID: <code className="bg-gray-100 px-2 py-1 rounded">{event.userId}</code>
                      </div>
                    )}
                  </div>
                </div>

                {/* Event-specific data */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="text-xs overflow-x-auto">
                    {JSON.stringify(
                      {
                        ...event,
                        id: undefined,
                        index: undefined,
                        type: undefined,
                        timestamp: undefined,
                        userId: undefined,
                      },
                      null,
                      2,
                    )}
                  </pre>
                </div>
              </div>
            ))}

            {(!data?.events || data.events.length === 0) && (
              <div className="text-center py-20">
                <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">ไม่พบ events</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {data && data.total > filters.limit && (
            <div className="mt-8 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                แสดง {filters.offset + 1} - {Math.min(filters.offset + filters.limit, data.total)} จาก {data.total}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleFilterChange('offset', Math.max(0, filters.offset - filters.limit))}
                  disabled={filters.offset === 0}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ก่อนหน้า
                </button>
                <button
                  onClick={() => handleFilterChange('offset', filters.offset + filters.limit)}
                  disabled={filters.offset + filters.limit >= data.total}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ถัดไป
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

