import { useEffect, useState } from 'react'
export function useDebounce<T>(input: T, delay = 240) {
  const [value, update] = useState(input)
  useEffect(() => {
    const id = setTimeout(() => update(input), delay)
    return () => clearTimeout(id)
  }, [input, delay])
  return value
}
