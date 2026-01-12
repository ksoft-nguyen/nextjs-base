"use client"
import { useCallback } from "react"
import { useLoading } from "../context/loadingContext"

interface UseAsyncActionOptions {
  loadingMessage?: string
  loadingSubMessage?: string
  onSuccess?: () => void
  onError?: (error: Error) => void
}

export const useAsyncAction = (options: UseAsyncActionOptions = {}) => {
  const { showLoading, hideLoading } = useLoading()

  const execute = useCallback(
    async (asyncFunction: () => Promise<unknown>) => {
      try {
        showLoading(options.loadingMessage, options.loadingSubMessage)
        const result = await asyncFunction()
        options.onSuccess?.()
        return result
      } catch (error) {
        options.onError?.(error as Error)
        throw error
      } finally {
        hideLoading()
      }
    },
    [showLoading, hideLoading, options],
  )

  return { execute }
}
