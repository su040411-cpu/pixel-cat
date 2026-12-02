import { useEffect, useState } from 'react'

// useState that is saved to localStorage, so the cats remember you.
export default function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or blocked: keep working without saving.
    }
  }, [key, value])

  return [value, setValue]
}
