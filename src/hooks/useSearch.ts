import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'
import { useDebounce } from './useDebounce'
import { useSearchParams } from './useSearchParams'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

/**
 * Custom hook for searching items with debouncing and stale response prevention.
 * Implements a robust search experience with proper cleanup and error handling.
 * Syncs search query with URL for shareable links.
 */
export function useSearch(): UseSearchReturn {
  // Use URL-synced query state for shareable search links
  const [query, setQuery] = useSearchParams('q')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Debounce the query to avoid excessive API calls during rapid typing
  const debouncedQuery = useDebounce(query, 300)

  // Track the latest request to prevent stale responses from overwriting newer ones
  const requestIdRef = useRef(0)
  
  // Track if the component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true)

  useEffect(() => {
    // Mark component as mounted
    isMountedRef.current = true

    return () => {
      // Mark component as unmounted to prevent any pending state updates
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    // Increment request ID for this search operation
    const currentRequestId = ++requestIdRef.current

    // Define async search function to keep useEffect clean
    const performSearch = async () => {
      // Only show loading state if component is still mounted
      if (isMountedRef.current) {
        setIsLoading(true)
        setError(null)
      }

      try {
        const data = await searchItems(debouncedQuery)
        
        // Only update state if:
        // 1. Component is still mounted
        // 2. This is still the most recent request
        if (isMountedRef.current && currentRequestId === requestIdRef.current) {
          setResults(data)
          setIsLoading(false)
        }
      } catch (err) {
        // Handle errors gracefully, but only if component is mounted and request is current
        if (isMountedRef.current && currentRequestId === requestIdRef.current) {
          const errorMessage = err instanceof Error 
            ? err.message 
            : 'An unexpected error occurred. Please try again.'
          setError(errorMessage)
          setIsLoading(false)
          // Keep previous results visible on error
        }
      }
    }

    performSearch()

    // No cleanup needed here since we're using refs to track validity
  }, [debouncedQuery])

  return { query, setQuery, results, isLoading, error }
}
