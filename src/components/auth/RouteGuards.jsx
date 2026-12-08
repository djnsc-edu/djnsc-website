import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { isAdminUser } from '../../utils/admin'

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p role="status">불러오는 중입니다.</p>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return children
}

export function AdminRoute({ children, fallback = '/' }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p role="status">불러오는 중입니다.</p>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (!isAdminUser(user)) return <Navigate to={fallback} replace />
  return children
}

