import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { LogoutDialog } from '../../components/auth/LogoutDialog'
import { useAuth } from '../../hooks/useAuth'
import { userRoleLabels } from '../../types/auth'
import { resolveAuthReturn, type AuthReturnRoute } from '../../utils/authRedirect'
import { AuthLayout } from './components/AuthLayout'
import { LoginForm } from './components/LoginForm'

export function LoginPage({ returnRoutes = [], homePath }: { returnRoutes?: readonly AuthReturnRoute[]; homePath?: string }) {
  const { isLoading, session, login } = useAuth()
  const { state } = useLocation()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const logoutTrigger = useRef<HTMLButtonElement>(null)
  const confirmation = useRef<HTMLHeadingElement>(null)
  const returnTo = session && (resolveAuthReturn(state, session.user.role, returnRoutes)
    ?? (homePath && resolveAuthReturn({ returnTo: homePath }, session.user.role, returnRoutes)))
  const focusEmail = typeof state === 'object' && state !== null && state.signedOut === true

  useEffect(() => {
    if (session && !returnTo) confirmation.current?.focus()
  }, [session, returnTo])

  if (returnTo) return <Navigate replace to={returnTo} />

  return (
    <AuthLayout>
      {isLoading ? (
        <p className="auth-subtitle" role="status" aria-busy="true">Restaurando sesión…</p>
      ) : session ? (
        <section className="auth-session" aria-labelledby="session-title">
          <span className="auth-session-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
          </span>
          <h1 className="auth-title" id="session-title" ref={confirmation} tabIndex={-1}>Sesión iniciada</h1>
          <p className="auth-subtitle">Ingresaste a la cuenta de tu restaurante.</p>
          <dl className="auth-session-data">
            <div><dt>Usuario</dt><dd>{session.user.name}</dd></div>
            <div><dt>Rol</dt><dd>{userRoleLabels[session.user.role]}</dd></div>
            <div><dt>Restaurante</dt><dd>{session.restaurant.name}</dd></div>
          </dl>
          <button ref={logoutTrigger} className="auth-primary" type="button" aria-haspopup="dialog" onClick={() => setLogoutOpen(true)}>Cerrar sesión</button>
          <LogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} returnFocusRef={logoutTrigger} />
        </section>
      ) : (
        <section aria-labelledby="login-title">
          <h1 className="auth-title auth-welcome" id="login-title">¡Bienvenido de nuevo!</h1>
          <p className="auth-subtitle">Inicia sesión para gestionar tu restaurante.</p>
          <LoginForm login={login} focusEmail={focusEmail} />
        </section>
      )}
    </AuthLayout>
  )
}
