import { useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuthStore } from '../store/useAuthStore'
import { fetchMe } from '../api/auth'

export default function AuthProvider({ children }) {
  const { setUser, setHydrated, clear } = useAuthStore()

  useEffect(() => {
    let mounted = true

    const syncProfile = async () => {
      try {
        const res = await fetchMe() // hits OUR backend, which verifies the
        // Supabase token and auto-creates/returns the matching Neon row
        if (mounted) setUser(res.data.user)
      } catch {
        // Token was valid to Supabase but our backend rejected it (e.g.
        // email not verified yet, or a transient error) — treat as logged out.
        if (mounted) clear()
      }
    }

    // 1. Check for an existing session on first load (e.g. page refresh)
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        syncProfile().finally(() => mounted && setHydrated())
      } else {
        setHydrated()
      }
    })

    // 2. React to login / logout / token refresh events afterward
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        clear()
      } else if (session) {
        syncProfile()
      }
    })

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  return children
}
