import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

export default function ProtectedRoute({ children, roles }) {
  const { isLoggedIn, user } = useAuthStore()

  if (!isLoggedIn) return <Navigate to="/login" replace />

  if (roles && !roles.includes(user?.role)) {
    // Redirect to role-appropriate home
    const home = user?.role === 'ADMIN' ? '/admin' : user?.role === 'SECRETARY' ? '/secretary' : '/dashboard'
    return <Navigate to={home} replace />
  }

  return children
}
