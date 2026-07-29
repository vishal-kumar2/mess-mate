import client from './client'

export const signup = async (payload) => {
  const res = await client.post('/auth/signup', payload)
  return res.data
}

export const login = async (payload) => {
  const res = await client.post('/auth/login', payload)
  return res.data
}

export const logoutUser = () => client.post('/auth/logout')

export const fetchMe       = ()     => client.get('/auth/me')
export const getProfile    = ()     => client.get('/users/profile')
export const updateHostel  = (hostel_id) => client.patch('/users/hostel', { hostel_id })
export const updateProfile = (data) => client.patch('/users/profile', data)
export const completeProfile = (data) => client.put('/auth/complete-profile', data)
