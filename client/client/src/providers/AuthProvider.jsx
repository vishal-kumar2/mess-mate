import { useEffect } from 'react'
import { useAuthStore } from '../store/useAuthStore'
import { fetchMe } from '../api/auth'

export default function AuthProvider({ children }) {
  const { setUser, setHydrated, clear } = useAuthStore()

  useEffect(() => {
    let mounted = true

    const syncProfile = async () => {
      try {
        const res = await fetchMe() 
        if (mounted) setUser(res.data.user)
      } catch {
        
        if (mounted) clear()
      }
    }

    // Check for an existing token on first load 
    const token = localStorage.getItem('token')
    if (token) {
      syncProfile().finally(() => mounted && setHydrated())
    } else {
      setHydrated()
    }

    return () => {
      mounted = false
    }
  }, [])

  return children
}
