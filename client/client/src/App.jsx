import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore'
import { ToastProvider } from './components/ui'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'

import LoginPage                    from './pages/LoginPage'
import StudentDashboard             from './pages/StudentDashboard'
import MenuPage                     from './pages/MenuPage'
import FeedbackPage                 from './pages/FeedbackPage'
import AnnouncementsPage            from './pages/AnnouncementsPage'
import SpecialDinnersPage           from './pages/SpecialDinnersPage'
import EmergencyContactsPage        from './pages/EmergencyContactsPage'
import AttendancePage               from './pages/AttendancePage'
import ComplaintsPage               from './pages/ComplaintsPage'

import SecretaryDashboard           from './pages/SecretaryDashboard'
import MenuManagerPage              from './pages/MenuManagerPage'
import AnnouncementsManagerPage     from './pages/AnnouncementsManagerPage'
import SpecialDinnersManagerPage    from './pages/SpecialDinnersManagerPage'
import SecretaryFeedbackPage        from './pages/SecretaryFeedbackPage'
import SecretaryAttendancePage      from './pages/SecretaryAttendancePage'   // ✅ ADDED
import ComplaintsManagerPage        from './pages/ComplaintsManagerPage'

import AdminDashboard               from './pages/AdminDashboard'
import HostelsPage                  from './pages/HostelsPage'
import AdminMenusPage               from './pages/AdminMenusPage'
import EmergencyContactsManagerPage from './pages/EmergencyContactsManagerPage'
import AttendanceChartPage          from './pages/AttendanceChartPage'

function RoleRedirect() {
  const { user, isLoggedIn, isHydrating } = useAuthStore()
  if (isHydrating) return null
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (user?.role === 'ADMIN')     return <Navigate to="/admin" replace />
  if (user?.role === 'SECRETARY') return <Navigate to="/secretary" replace />
  return <Navigate to="/dashboard" replace />
}

const PR = ({ roles, children }) => <ProtectedRoute roles={roles}>{children}</ProtectedRoute>

export default function App() {
  return (
    <>
      <ToastProvider />
      <ErrorBoundary>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RoleRedirect />} />

          {/* Student */}
          <Route path="/dashboard"          element={<PR roles={['STUDENT']}><StudentDashboard/></PR>} />
          <Route path="/menu"               element={<PR roles={['STUDENT']}><MenuPage/></PR>} />
          <Route path="/feedback"           element={<PR roles={['STUDENT']}><FeedbackPage/></PR>} />
          <Route path="/announcements"      element={<PR roles={['STUDENT']}><AnnouncementsPage/></PR>} />
          <Route path="/special-dinners"    element={<PR roles={['STUDENT']}><SpecialDinnersPage/></PR>} />
          <Route path="/emergency-contacts" element={<PR roles={['STUDENT']}><EmergencyContactsPage/></PR>} />
          <Route path="/attendance"         element={<PR roles={['STUDENT']}><AttendancePage/></PR>} />
          <Route path="/complaints"         element={<PR roles={['STUDENT']}><ComplaintsPage/></PR>} />

          {/* Secretary */}
          <Route path="/secretary"                  element={<PR roles={['SECRETARY']}><SecretaryDashboard/></PR>} />
          <Route path="/secretary/menu"             element={<PR roles={['SECRETARY']}><MenuManagerPage/></PR>} />
          <Route path="/secretary/attendance"       element={<PR roles={['SECRETARY']}><SecretaryAttendancePage/></PR>} />  {/* ✅ ADDED */}
          <Route path="/secretary/announcements"    element={<PR roles={['SECRETARY']}><AnnouncementsManagerPage/></PR>} />
          <Route path="/secretary/special-dinners"  element={<PR roles={['SECRETARY']}><SpecialDinnersManagerPage/></PR>} />
          <Route path="/secretary/feedback"         element={<PR roles={['SECRETARY']}><SecretaryFeedbackPage/></PR>} />
          <Route path="/secretary/complaints"       element={<PR roles={['SECRETARY','ADMIN']}><ComplaintsManagerPage/></PR>} />

          {/* Admin */}
          <Route path="/admin"                    element={<PR roles={['ADMIN']}><AdminDashboard/></PR>} />
          <Route path="/admin/hostels"            element={<PR roles={['ADMIN']}><ErrorBoundary><HostelsPage/></ErrorBoundary></PR>} />
          <Route path="/admin/menus"              element={<PR roles={['ADMIN']}><AdminMenusPage/></PR>} />
          <Route path="/admin/announcements"      element={<PR roles={['ADMIN','SECRETARY']}><AnnouncementsManagerPage/></PR>} />
          <Route path="/admin/special-dinners"    element={<PR roles={['ADMIN','SECRETARY']}><SpecialDinnersManagerPage/></PR>} />
          <Route path="/admin/emergency-contacts" element={<PR roles={['ADMIN']}><EmergencyContactsManagerPage/></PR>} />
          <Route path="/admin/attendance"         element={<PR roles={['ADMIN']}><AttendanceChartPage/></PR>} />
          <Route path="/admin/complaints"         element={<PR roles={['ADMIN']}><ComplaintsManagerPage/></PR>} />

          <Route path="*" element={<RoleRedirect />} />
        </Routes>
      </ErrorBoundary>
    </>
  )
}
