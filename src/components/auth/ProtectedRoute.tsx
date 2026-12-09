import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AuthLoading } from './AuthLoading'

export function ProtectedRoute({ children }: { children?: ReactNode }) {
  const { isLoading, session } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (isLoading) return <AuthLoading />
  if (session?.user.status !== 'Active') {
    return <Navigate replace to="/login" state={{ returnTo: `${pathname}${search}${hash}` }} />
  }
  return children ?? <Outlet />
}
