import { useEffect, useState } from 'react'

const SEARCH_DELAY_MS = 300

export function useDebouncedSearchTerm(value: string) {
  const trimmedValue = value.trim()
  const [debouncedState, setDebouncedState] = useState({ source: '', value: '' })

  useEffect(() => {
    if (!trimmedValue) return

    const timeoutId = window.setTimeout(() => {
      setDebouncedState({ source: trimmedValue, value: trimmedValue })
    }, SEARCH_DELAY_MS)

    return () => window.clearTimeout(timeoutId)
  }, [trimmedValue])

  const debouncedValue = debouncedState.source === trimmedValue ? debouncedState.value : ''

  return { trimmedValue, debouncedValue }
}
