import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthLoading } from './components/auth/AuthLoading'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { authPreviewRoutes } from './pages/dev/authPreviewRoutes'
import { adminHome, adminReturnRoutes } from './routes/adminAccess'
import { routePatterns } from './routes/paths'

const AdminRoutes = lazy(() => import('./routes/AdminRoutes'))
const AuthPreviewPage = import.meta.env.DEV ? lazy(() => import('./pages/dev/AuthPreviewPage')) : null
const returnRoutes = AuthPreviewPage ? [...adminReturnRoutes, ...authPreviewRoutes] : adminReturnRoutes

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage returnRoutes={returnRoutes} homePath={adminHome.path} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        {AuthPreviewPage && authPreviewRoutes.map(route => (
          <Route key={route.path} path={route.path} element={
            <Suspense fallback={<AuthLoading />}><AuthPreviewPage route={route} /></Suspense>
          } />
        ))}
        <Route path={routePatterns.catchAll} element={<Suspense fallback={<AuthLoading />}><AdminRoutes /></Suspense>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
