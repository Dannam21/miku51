import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { userRoleLabels, type RegistrationResult } from '../../types/auth'
import { AuthLayout } from './components/AuthLayout'
import { RegisterForm } from './components/RegisterForm'
import './register.css'

export function RegisterPage() {
  const { register } = useAuth()
  const [result, setResult] = useState<RegistrationResult>()
  const confirmation = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (result) confirmation.current?.focus()
  }, [result])

  return (
    <AuthLayout wide={!result}>
      {result ? (
        <section className="auth-session" aria-labelledby="registration-success">
          <span className="auth-session-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
          </span>
          <h1 className="auth-title" id="registration-success" ref={confirmation} tabIndex={-1}>¡Cuenta creada!</h1>
          <p className="auth-subtitle">Ya puedes iniciar sesión para administrar tu restaurante.</p>
          <dl className="auth-session-data">
            <div><dt>Usuario</dt><dd>{result.user.name}</dd></div>
            <div><dt>Restaurante</dt><dd>{result.restaurant.name}</dd></div>
            <div><dt>Rol</dt><dd>{userRoleLabels[result.user.role]}</dd></div>
          </dl>
          <Link className="auth-primary" to="/login">Ir a iniciar sesión</Link>
        </section>
      ) : (
        <section aria-labelledby="register-title">
          <h1 className="auth-title auth-welcome" id="register-title">Crea tu cuenta</h1>
          <p className="auth-subtitle">Regístrate y administra tu restaurante con MIKU51.</p>
          <RegisterForm register={register} onRegistered={setResult} />
          <p className="auth-register">¿Ya tienes una cuenta?{' '}<Link className="auth-text-button" to="/login">Iniciar sesión</Link></p>
        </section>
      )}
    </AuthLayout>
  )
}
