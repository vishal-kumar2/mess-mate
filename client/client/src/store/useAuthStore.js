import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  isLoggedIn: false,
  // true until we've checked for an existing token on load —
  // ProtectedRoute waits on this so it doesn't redirect to /login before
  // we've had a chance to validate a stored session.
  isHydrating: true,

  // Call after a successful /auth/login or /auth/signup response.
  // Persists our own JWT and marks the user as logged in.
  login: (token, user) => {
    localStorage.setItem('token', token)
    set({ user, isLoggedIn: true })
  },

  setUser: (user) => set({ user, isLoggedIn: !!user }),

  // Call this after profile/hostel updates to keep local state in sync
  updateUser: (user) => set({ user }),

  setHydrated: () => set({ isHydrating: false }),

  clear: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('mm_read_notifs')
    set({ user: null, isLoggedIn: false })
  },
}))

export const isAdmin     = (user) => user?.role === 'ADMIN'
export const isSecretary = (user) => user?.role === 'SECRETARY'
export const isStudent   = (user) => user?.role === 'STUDENT'
