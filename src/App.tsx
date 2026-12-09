import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthLoading } from './components/auth/AuthLoading'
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
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage returnRoutes={returnRoutes} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        {AuthPreviewPage && authPreviewRoutes.map(route => (
          <Route key={route.path} path={route.path} element={
            <Suspense fallback={<AuthLoading />}><AuthPreviewPage route={route} /></Suspense>
          } />
        ))}
        <Route path="*" element={<main><h1>Página no encontrada</h1></main>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
