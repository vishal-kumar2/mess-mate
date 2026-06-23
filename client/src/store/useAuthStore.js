import { create } from 'zustand'

const storedUser  = JSON.parse(localStorage.getItem('mm_user') || 'null')
const storedToken = localStorage.getItem('mm_token') || null

export const useAuthStore = create((set) => ({
  user:      storedUser,
  token:     storedToken,
  isLoggedIn: !!storedToken,

  setAuth: ({ user, token }) => {
    localStorage.setItem('mm_token', token)
    localStorage.setItem('mm_user', JSON.stringify(user))
    set({ user, token, isLoggedIn: true })
  },

  // Call this after profile/hostel updates to keep local state in sync
  updateUser: (user) => {
    localStorage.setItem('mm_user', JSON.stringify(user))
    set({ user })
  },

  logout: () => {
    localStorage.removeItem('mm_token')
    localStorage.removeItem('mm_user')
    localStorage.removeItem('mm_read_notifs')
    set({ user: null, token: null, isLoggedIn: false })
  },
}))

export const isAdmin     = (user) => user?.role === 'ADMIN'
export const isSecretary = (user) => user?.role === 'SECRETARY'
export const isStudent   = (user) => user?.role === 'STUDENT'
