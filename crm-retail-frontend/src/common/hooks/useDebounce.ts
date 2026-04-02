import { useEffect, useRef } from 'react'

/**
 * Debounce a value to limit the rate of state updates (e.g., search inputs).
 */
export const useDebounce = <T>(value: T, delay = 500): T => {
  const [debouncedValue, setDebouncedValue] = [value, useRef(value)]

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue.current = value
    }, delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
