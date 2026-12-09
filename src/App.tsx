import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthLoading } from './components/auth/AuthLoading'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { AdminLayout } from './layout/AdminLayout'
import { inventoryLinks, primaryLinks } from './layout/navigation'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { authPreviewRoutes } from './pages/dev/authPreviewRoutes'

const AuthPreviewPage = import.meta.env.DEV ? lazy(() => import('./pages/dev/AuthPreviewPage')) : null
const returnRoutes = import.meta.env.DEV ? authPreviewRoutes : []

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage returnRoutes={returnRoutes} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        {AuthPreviewPage && authPreviewRoutes.map(route => (
          <Route key={route.path} path={route.path} element={
            <Suspense fallback={<AuthLoading />}><AuthPreviewPage route={route} /></Suspense>
          } />
        ))}
        <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          {[...primaryLinks, { path: '/inventario', label: 'Inventario' }, ...inventoryLinks].map(({ path, label }) => (
            <Route key={path} path={path} element={<h1>{label}</h1>} />
          ))}
        </Route>
        <Route path="*" element={<main><h1>Página no encontrada</h1></main>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
