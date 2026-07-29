import client from './client'
export { signup, login } from './auth'

// Menus
export const getAllMenus       = ()       => client.get('/menus')
export const getMyHostelMenus = ()       => client.get('/menus/my-hostel')
export const createMenu       = (data)   => client.post('/menus', data)
export const updateMenu       = (id, d)  => client.patch(`/menus/${id}`, d)
export const deleteMenu       = (id)     => client.delete(`/menus/${id}`)

// Hostels
export const getAllHostels       = ()       => client.get('/hostels')
export const createHostel       = (data)   => client.post('/hostels', data)
export const updateHostelApi    = (id, d)  => client.patch(`/hostels/${id}`, d)
export const deleteHostelApi    = (id)     => client.delete(`/hostels/${id}`)
export const assignSecretary    = (data)   => client.post('/hostels/assign-secretary', data)
export const getActiveSecretary = (id)     => client.get(`/hostels/${id}/secretary`)

// Announcements
export const getAllAnnouncements = ()      => client.get('/announcements')
export const createAnnouncement  = (data)  => client.post('/announcements', data)
export const updateAnnouncement  = (id, d) => client.patch(`/announcements/${id}`, d)
export const deleteAnnouncement  = (id)    => client.delete(`/announcements/${id}`)

// Ratings
export const createRating   = (data)     => client.post('/ratings', data)
export const getMenuRatings = (menuId)   => client.get(`/ratings/menu/${menuId}`)
export const updateRating   = (id, data) => client.patch(`/ratings/${id}`, data)

// Feedback
export const createFeedback  = (data)   => client.post('/feedbacks', data)
export const getMenuFeedback = (menuId) => client.get(`/feedbacks/menu/${menuId}`)
export const deleteFeedback  = (id)     => client.delete(`/feedbacks/${id}`)

// Special Dinners
export const getAllSpecialDinners = ()      => client.get('/special-dinners')
export const createSpecialDinner  = (data)  => client.post('/special-dinners', data)
export const updateSpecialDinner  = (id, d) => client.patch(`/special-dinners/${id}`, d)
export const deleteSpecialDinner  = (id)    => client.delete(`/special-dinners/${id}`)

// Notifications (server registers as /api/notification)
export const getNotifications = () => client.get('/notification')

// Emergency Contacts
export const getMyEmergencyContacts    = ()       => client.get('/emergency-contacts')
export const getHostelEmergencyContacts= (hId)    => client.get(`/emergency-contacts/${hId}`)
export const createEmergencyContact    = (data)   => client.post('/emergency-contacts', data)
export const updateEmergencyContact    = (id, d)  => client.patch(`/emergency-contacts/${id}`, d)
export const deleteEmergencyContact    = (id)     => client.delete(`/emergency-contacts/${id}`)

// Meal Attendance
export const markAttendance    = (data) => client.post('/attendance', data)
export const getMyAttendance   = ()     => client.get('/attendance/my')
export const getHostelAttendance = (hId) => client.get(`/attendance/hostel/${hId}`)

// Complaints
export const createComplaint         = (data)   => client.post('/complaints', data)
export const getMyComplaints         = ()        => client.get('/complaints/my')
export const getHostelComplaints     = (q)       => client.get('/complaints/hostel', { params: q })
export const getHostelComplaintsById = (hId, q) => client.get(`/complaints/hostel/${hId}`, { params: q })
export const updateComplaintStatus   = (id, d)  => client.patch(`/complaints/${id}/status`, d)
export const getComplaintStats       = (hId)    => client.get(`/complaints/stats/${hId}`)

// Aliases for HostelsPage backward compat
export const updateHostel = updateHostelApi
export const deleteHostel = deleteHostelApi
