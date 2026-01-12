"use client"
import type React from "react"
import { createContext, useContext, useState, type ReactNode } from "react"
import { LoadingFallback } from "../components"


interface LoadingContextType {
  isLoading: boolean
  showLoading: (message?: string, subMessage?: string) => void
  hideLoading: () => void
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

interface LoadingProviderProps {
  children: ReactNode
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<string>()
  const [subMessage, setSubMessage] = useState<string>()

  const showLoading = (msg?: string, subMsg?: string) => {
    setMessage(msg)
    setSubMessage(subMsg)
    setIsLoading(true)
  }

  const hideLoading = () => {
    setIsLoading(false)
    setMessage(undefined)
    setSubMessage(undefined)
  }

  return (
    <LoadingContext.Provider value={{ isLoading, showLoading, hideLoading }}>
      {children}
      {isLoading && <LoadingFallback message={message} subMessage={subMessage} />}
    </LoadingContext.Provider>
  )
}

export const useLoading = (): LoadingContextType => {
  const context = useContext(LoadingContext)
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider")
  }
  return context
}
