"use client"

import { useState, useEffect } from "react"

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value] = useState<T>(() => {
    if (typeof window === "undefined") {
      return defaultValue
    }

    try {
      const item = localStorage.getItem(key)
      console.log('item', item)
      return item ? item as T : defaultValue
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
      return defaultValue
    }
  })
  return [value] as const
}
