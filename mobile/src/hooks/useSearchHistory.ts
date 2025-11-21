/**
 * Search History Hook
 * Manages recent searches and suggestions
 */

import { useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

const SEARCH_HISTORY_KEY = '@search_history'
const MAX_HISTORY_ITEMS = 10

export interface SearchHistoryItem {
  query: string
  timestamp: number
}

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryItem[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])

  useEffect(() => {
    loadHistory()
    loadSuggestions()
  }, [])

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(SEARCH_HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as SearchHistoryItem[]
        setHistory(parsed.sort((a, b) => b.timestamp - a.timestamp))
      }
    } catch (error) {
      console.error('Failed to load search history:', error)
    }
  }

  const loadSuggestions = async () => {
    // Mock suggestions - replace with API call later
    const mockSuggestions = [
      'โทรศัพท์',
      'เสื้อผ้า',
      'รองเท้า',
      'กระเป๋า',
      'เครื่องสำอาง',
      'ของเล่น',
      'หนังสือ',
      'อิเล็กทรอนิกส์',
    ]
    setSuggestions(mockSuggestions)
  }

  const addToHistory = async (query: string) => {
    if (!query.trim()) return

    try {
      const newItem: SearchHistoryItem = {
        query: query.trim(),
        timestamp: Date.now(),
      }

      const updated = [
        newItem,
        ...history.filter((item) => item.query.toLowerCase() !== query.toLowerCase()),
      ].slice(0, MAX_HISTORY_ITEMS)

      setHistory(updated)
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated))
    } catch (error) {
      console.error('Failed to save search history:', error)
    }
  }

  const removeFromHistory = async (query: string) => {
    try {
      const updated = history.filter((item) => item.query !== query)
      setHistory(updated)
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated))
    } catch (error) {
      console.error('Failed to remove from search history:', error)
    }
  }

  const clearHistory = async () => {
    try {
      setHistory([])
      await AsyncStorage.removeItem(SEARCH_HISTORY_KEY)
    } catch (error) {
      console.error('Failed to clear search history:', error)
    }
  }

  const getFilteredSuggestions = (query: string): string[] => {
    if (!query.trim()) return suggestions.slice(0, 5)

    const lowerQuery = query.toLowerCase()
    return suggestions
      .filter((suggestion) => suggestion.toLowerCase().includes(lowerQuery))
      .slice(0, 5)
  }

  return {
    history,
    suggestions,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getFilteredSuggestions,
  }
}

