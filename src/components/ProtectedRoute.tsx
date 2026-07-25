import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import Spinner from './Spinner'
import type { UserRole } from '../lib/types'

interface ProtectedRouteProps { children: React.ReactNode; roles?: UserRole[] }

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner label="Loading..." />
  if (!user) return <Navigate to="/signup" state={{ from: location }} replace />
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to="/" replace />
  return <>{children}</>
}
