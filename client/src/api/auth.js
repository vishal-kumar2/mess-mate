import client from './client'

export const login         = (data) => client.post('/auth/login', data)
export const register      = (data) => client.post('/auth/register', data)
export const logout        = ()     => client.post('/auth/logout')
export const getProfile    = ()     => client.get('/users/profile')
export const updateHostel  = (hostel_id) => client.patch('/users/hostel', { hostel_id })
export const updateProfile = (data) => client.patch('/users/profile', data)   // NEW
