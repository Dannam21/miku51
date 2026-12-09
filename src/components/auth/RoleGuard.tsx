import type { ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { hasPermission, type RoutePermission } from '../../config/permissions'
import { useAuth } from '../../hooks/useAuth'
import { AccessDeniedPage } from '../../pages/auth/AccessDeniedPage'
import { resolveAuthReturn, type AuthReturnRoute } from '../../utils/authRedirect'
import { ProtectedRoute } from './ProtectedRoute'

interface RoleGuardProps {
  permission: RoutePermission
  home?: AuthReturnRoute
  children?: ReactNode
}

export function RoleGuard({ permission, home, children }: RoleGuardProps) {
  const { session } = useAuth()
  const { pathname } = useLocation()
  const role = session?.user.role
  const allowed = hasPermission(role, permission.module, permission.action)
  const fallback = home && home.path !== pathname ? resolveAuthReturn({ returnTo: home.path }, role, [home]) : undefined

  return (
    <ProtectedRoute>
      {allowed ? children ?? <Outlet /> : <AccessDeniedPage home={fallback} />}
    </ProtectedRoute>
  )
}
