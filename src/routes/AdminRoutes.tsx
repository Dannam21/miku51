import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { Link, matchPath, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { RoleGuard } from '../components/auth/RoleGuard'
import { useAuth } from '../hooks/useAuth'
import { AdminLayout } from '../layout/AdminLayout'
import { inventoryLinks, inventorySection, primaryLinks } from '../layout/navigation'
import { AuthLayout } from '../pages/auth/components/AuthLayout'
import { adminHome, adminReturnRoutes } from './adminAccess'
import { RouteLoading } from './RouteLoading'
import { paths, routePatterns } from './paths'

const AdminModulePage = lazy(() => import('../pages/AdminModulePage'))
const pages: Partial<Record<string, LazyExoticComponent<ComponentType>>> = {
  [paths.team]: lazy(() => import('../pages/team/TeamPage').then(module => ({ default: module.TeamPage }))),
  [paths.reports]: lazy(() => import('../pages/reports/ReportsPage').then(module => ({ default: module.ReportsPage }))),
  [paths.costs]: lazy(() => import('../pages/costs/CostsPage')),
  [paths.sales]: lazy(() => import('../pages/sales/SalesPage')),
}
const adminModules = [...primaryLinks, inventorySection, ...inventoryLinks]

function NotFound() {
  const { session } = useAuth()
  return (
    <AuthLayout>
      <section className="access-denied">
        <h1 className="auth-title auth-welcome">Página no encontrada</h1>
        <p className="auth-subtitle">La dirección solicitada no corresponde a una página de MIKU51.</p>
        <div className="auth-divider" aria-hidden="true" />
        <Link className="auth-primary" to={session ? paths.home : '/login'} replace>
          {session ? 'Volver al inicio' : 'Ir a iniciar sesión'}
        </Link>
      </section>
    </AuthLayout>
  )
}

function RequireAdminPermission() {
  const { pathname } = useLocation()
  const permission = adminReturnRoutes.find(route => matchPath(route.path, pathname))
  return permission ? <RoleGuard permission={permission} home={adminHome} /> : <NotFound />
}

export default function AdminRoutes() {
  const { restaurant } = useAuth()
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<RequireAdminPermission />}>
          <Route element={<AdminLayout />}>
            <Route element={<Suspense fallback={<RouteLoading />}><Outlet /></Suspense>}>
              {adminModules.map(({ path, label }) => {
                const Page = pages[path]
                return <Route key={path} path={path}
                  element={Page ? <Page key={restaurant?.id} /> : <AdminModulePage title={label} />} />
              })}
            </Route>
          </Route>
        </Route>
      </Route>
      <Route path={routePatterns.catchAll} element={<NotFound />} />
    </Routes>
  )
}
