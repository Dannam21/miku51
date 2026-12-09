import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { userRoleLabels } from '../../types/auth'
import { AuthLayout } from './components/AuthLayout'
import { LoginForm } from './components/LoginForm'

export function LoginPage() {
  const { isLoading, session, login, logout } = useAuth()
  const [signedOutHere, setSignedOutHere] = useState(false)
  const confirmation = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (session) confirmation.current?.focus()
  }, [session])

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
          <p className="auth-subtitle">Ya puedes verificar tu acceso de demostración.</p>
          <dl className="auth-session-data">
            <div><dt>Usuario</dt><dd>{session.user.name}</dd></div>
            <div><dt>Rol</dt><dd>{userRoleLabels[session.user.role]}</dd></div>
            <div><dt>Restaurante</dt><dd>{session.restaurant.name}</dd></div>
          </dl>
          <button className="auth-primary" type="button" onClick={() => { setSignedOutHere(true); logout() }}>Cerrar sesión</button>
        </section>
      ) : (
        <section aria-labelledby="login-title">
          <h1 className="auth-title auth-welcome" id="login-title">¡Bienvenido de nuevo!</h1>
          <p className="auth-subtitle">Inicia sesión para gestionar tu restaurante.</p>
          <LoginForm login={login} focusEmail={signedOutHere} />
        </section>
      )}
    </AuthLayout>
  )
}
