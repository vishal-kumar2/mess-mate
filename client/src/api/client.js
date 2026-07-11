import axios from 'axios'
import { supabase } from '../lib/supabaseClient'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
})

// Pull a fresh Supabase session token on every request. supabase-js keeps
// the session in its own localStorage entry and auto-refreshes it before
// expiry, so this always attaches a valid (non-stale) token — unlike
// reading a token we stored once at login time.
client.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      // Token invalid/expired and couldn't refresh — force a real sign-out
      // so Supabase's local session is cleared too, not just our app state.
      await supabase.auth.signOut()
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default client
