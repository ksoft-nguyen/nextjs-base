import sequelize from "./db.config"
import type { NextRequest } from "next/server"

// Track connection status
let isConnected = false
let connectionPromise: Promise<void> | null = null

export const connectDb = async (): Promise<void> => {
  // If already connected, return immediately
  if (isConnected) {
    return
  }

  // If connection is in progress, wait for it
  if (connectionPromise) {
    return connectionPromise
  }

  // Start new connection
  connectionPromise = (async () => {
    try {
      await sequelize.authenticate()
      console.log("Database connection has been established successfully.")
      isConnected = true
    } catch (error) {
      console.error("Unable to connect to the database:", error)
      connectionPromise = null // Reset promise on failure
      throw error
    }
  })()

  return connectionPromise
}

// Initialize connection on module load (optional)
export const initializeDb = async (): Promise<void> => {
  if (!isConnected) {
    await connectDb()
  }
}

// Enhanced wrapper with better error handling and connection reuse
export function withDBInit<T>(
  handler: (req: NextRequest, context: T) => Promise<Response>
): (req: NextRequest, context: T) => Promise<Response> {
  return async (req: NextRequest, context: T) => {
    try {
      await connectDb(); 
      return await handler(req, context);
    } catch (error) {
      return new Response(
        JSON.stringify({
          message: "Database connection failed",
          error: process.env.NODE_ENV === "development" ? (error as Error).message : "Internal server error",
          success: false,
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      )
    }
  }
}

// Health check function
export const checkDbConnection = async (): Promise<boolean> => {
  try {
    await sequelize.authenticate()
    return true
  } catch (error) {
    console.error("Database health check failed:", error)
    isConnected = false
    connectionPromise = null
    return false
  }
}

// Graceful shutdown
export const closeDbConnection = async (): Promise<void> => {
  try {
    await sequelize.close()
    isConnected = false
    connectionPromise = null
    console.log("Database connection closed.")
  } catch (error) {
    console.error("Error closing database connection:", error)
  }
}
