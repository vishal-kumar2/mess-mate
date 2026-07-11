import client from './client'

// Registration, login, email verification, and Google sign-in are all
// handled by supabase-js directly (see src/lib/supabaseClient.js and
// LoginPage.jsx) — there is no /auth/register or /auth/login on our own
// backend anymore. These calls hit OUR backend for app-specific data,
// authenticated via the Supabase token attached in api/client.js.

export const fetchMe       = ()     => client.get('/auth/me')
export const getProfile    = ()     => client.get('/users/profile')
export const updateHostel  = (hostel_id) => client.patch('/users/hostel', { hostel_id })
export const updateProfile = (data) => client.patch('/users/profile', data)
export const completeProfile = (data) => client.put('/auth/complete-profile', data)
