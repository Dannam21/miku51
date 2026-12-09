import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthError } from '../../../services/authService'
import type { AuthContextValue } from '../../../types/auth'
import { isEmail, normalizeEmail } from '../../../utils/registrationValidation'
import { DemoAccess } from './DemoAccess'
import { PasswordInput } from './PasswordInput'

type Field = 'email' | 'password'
type FieldErrors = Partial<Record<Field, string>>

function loginError(error: unknown) {
  if (error instanceof AuthError) {
    if (error.code === 'invalid-credentials') return 'El correo o la contraseña son incorrectos.'
    if (error.code === 'inactive-user') return 'Tu cuenta está inactiva. Contacta con el administrador.'
    if (error.code === 'missing-fields') return 'Ingresa tu correo electrónico y contraseña.'
    if (error.code === 'storage') return error.message
  }
  return 'No pudimos iniciar sesión. Vuelve a intentarlo.'
}

export function LoginForm({ login, focusEmail }: { login: AuthContextValue['login']; focusEmail: boolean }) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inFlight = useRef(false)
  const emailInput = useRef<HTMLInputElement>(null)

  function fillCredentials(email: string, password: string) {
    const emailField = emailInput.current
    const passwordField = emailField?.form?.elements.namedItem('password')
    if (inFlight.current || !emailField || !(passwordField instanceof HTMLInputElement)) return

    emailField.value = email
    passwordField.value = password
    setFieldErrors({})
    setError('')
    setNotice('')
    emailField.focus()
  }

  function clearError(field: Field) {
    if (fieldErrors[field]) setFieldErrors(current => ({ ...current, [field]: undefined }))
    if (error) setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const email = normalizeEmail(String(data.get('email') ?? ''))
    const password = String(data.get('password') ?? '')
    const nextErrors: FieldErrors = {}
    if (!email) nextErrors.email = 'Ingresa tu correo electrónico.'
    else if (!isEmail(email)) nextErrors.email = 'Ingresa un correo electrónico válido.'
    if (!password.trim()) nextErrors.password = 'Ingresa tu contraseña.'

    setNotice('')
    setError('')
    setFieldErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) {
      const first = form.elements.namedItem(nextErrors.email ? 'email' : 'password')
      if (first instanceof HTMLInputElement) requestAnimationFrame(() => first.focus())
      return
    }

    inFlight.current = true
    setSubmitting(true)
    try {
      await login({ email, password })
    } catch (issue) {
      setError(loginError(issue))
    } finally {
      inFlight.current = false
      setSubmitting(false)
    }
  }

  return (
    <>
      <form className="auth-form" noValidate onSubmit={submit}>
        <div className="auth-field">
          <label htmlFor="login-email">
            <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
            </svg>
            Correo electrónico
          </label>
          <input ref={emailInput} id="login-email" name="email" type="email" placeholder="correo@ejemplo.com" autoComplete="username" autoCapitalize="none"
            spellCheck={false} required autoFocus={focusEmail} onInput={() => clearError('email')}
            aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'login-email-error' : undefined} />
          {fieldErrors.email && <p className="auth-field-error" id="login-email-error" role="alert">{fieldErrors.email}</p>}
        </div>
        <PasswordInput error={fieldErrors.password} onInput={() => clearError('password')} />
        <button className="auth-text-button auth-recovery" type="button"
          onClick={() => setNotice('La recuperación de contraseña estará disponible próximamente.')}>¿Olvidaste tu contraseña?</button>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-primary" type="submit" disabled={submitting} aria-busy={submitting}>
          {submitting ? <span className="auth-spinner" aria-hidden="true" /> : (
            <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6M3 12h12m-5-5 5 5-5 5" />
            </svg>
          )}
          {submitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
        </button>
        <span className="sr-only" role="status">{submitting ? 'Iniciando sesión…' : ''}</span>
      </form>
      <div className="auth-divider" aria-hidden="true" />
      {import.meta.env.DEV && <DemoAccess fillCredentials={fillCredentials} />}
      <p className="auth-register">¿No tienes una cuenta?{' '}
        <Link className="auth-text-button" to="/register">Regístrate</Link>
      </p>
      <div className="auth-notice" role="status">{notice}</div>
    </>
  )
}
