import { createClient } from '@supabase/supabase-js'
import WebSocket from 'ws'
import { config } from 'dotenv'
config()

// Polyfill WebSocket globally for Node.js 20 environment
global.WebSocket = WebSocket

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Anon Key is missing in environment variables.')
}

export function getSupabaseClient (token) {
  const options = {
    realtime: {
      webSocket: WebSocket
    }
  }

  if (token) {
    options.global = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  }

  return createClient(supabaseUrl, supabaseAnonKey, options)
}

// Keep a default client for tokenless operations if needed
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
