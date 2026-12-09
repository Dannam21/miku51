import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from './components/AuthLayout'
import '../../components/auth/auth-gates.css'

export function AccessDeniedPage({ home = '/login' }: { home?: string }) {
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    title.current?.focus()
  }, [])

  return (
    <AuthLayout>
      <section className="access-denied" aria-labelledby="access-denied-title">
        <span className="access-denied-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3a30 30 0 0 0 10 4v8c0 6-4 10-10 14C10 25 6 21 6 15V7a30 30 0 0 0 10-4Z" />
            <rect x="12" y="14" width="8" height="7" rx="1.3" />
            <path d="M14 14v-2a2 2 0 0 1 4 0v2m-2 3v1" />
          </svg>
        </span>
        <h1 className="auth-title auth-welcome" id="access-denied-title" ref={title} tabIndex={-1}>¡Acceso restringido!</h1>
        <p className="auth-subtitle">No tienes los permisos necesarios para acceder a esta sección del restaurante.</p>
        <div className="auth-divider" aria-hidden="true" />
        <Link className="auth-primary" to={home} replace>
          <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
          </svg>
          Volver al inicio
        </Link>
      </section>
    </AuthLayout>
  )
}
