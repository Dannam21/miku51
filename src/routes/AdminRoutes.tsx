import { lazy, Suspense } from 'react'
import { Outlet, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../layout/AdminLayout'
import { inventoryLinks, inventorySection, primaryLinks } from '../layout/navigation'
import { RouteLoading } from './RouteLoading'
import { routePatterns } from './paths'

const AdminModulePage = lazy(() => import('../pages/AdminModulePage'))
const adminModules = [...primaryLinks, inventorySection, ...inventoryLinks]

export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route element={<Suspense fallback={<RouteLoading />}><Outlet /></Suspense>}>
          {adminModules.map(({ path, label }) => (
            <Route key={path} path={path} element={<AdminModulePage title={label} />} />
          ))}
          <Route path={routePatterns.catchAll} element={<h1>Página no encontrada</h1>} />
        </Route>
      </Route>
    </Routes>
  )
}
