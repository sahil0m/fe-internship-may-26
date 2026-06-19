import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Use a ref to track the latest request ID to prevent stale responses
  const requestIdRef = useRef(0)

  useEffect(() => {
    // Increment request ID for this new search
    const currentRequestId = ++requestIdRef.current

    // Set up debounce timer
    const timeoutId = setTimeout(async () => {
      setIsLoading(true)
      setError(null)

      try {
        const data = await searchItems(query)
        
        // Only update state if this is still the most recent request
        if (currentRequestId === requestIdRef.current) {
          setResults(data)
          setIsLoading(false)
        }
      } catch (err) {
        // Only update error state if this is still the most recent request
        if (currentRequestId === requestIdRef.current) {
          setError(err instanceof Error ? err.message : 'Something went wrong')
          setIsLoading(false)
        }
      }
    }, 300)

    // Cleanup function to cancel pending timer
    return () => {
      clearTimeout(timeoutId)
    }
  }, [query])

  return { query, setQuery, results, isLoading, error }
}
