import { useEffect, useState } from 'react'

/**
 * Custom hook for syncing state with URL search parameters.
 * Enables sharing search results via URL (e.g., ?q=react)
 * 
 * @param paramName - The URL parameter name to sync with
 * @returns A tuple of [value, setValue] similar to useState
 */
export function useSearchParams(paramName: string): [string, (value: string) => void] {
  // Initialize from URL on first render
  const [value, setValue] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get(paramName) || ''
  })

  // Sync to URL when value changes
  useEffect(() => {
    const url = new URL(window.location.href)
    
    if (value) {
      url.searchParams.set(paramName, value)
    } else {
      url.searchParams.delete(paramName)
    }

    // Update URL without triggering a page reload
    window.history.replaceState({}, '', url.toString())
  }, [value, paramName])

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search)
      setValue(params.get(paramName) || '')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [paramName])

  return [value, setValue]
}
