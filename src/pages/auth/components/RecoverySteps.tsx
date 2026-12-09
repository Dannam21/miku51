import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { RecoveryRequest } from '../../../services/passwordRecoveryService'
import { isEmail, minimumPasswordLength, normalizeEmail, passwordRequirements, validatePasswordFields } from '../../../utils/registrationValidation'
import { PasswordInput } from './PasswordInput'
import { VerificationCodeInput } from './VerificationCodeInput'

const icons = {
  mail: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 2 10 6 10-6',
  send: 'm22 2-7 20-4-9-9-4 20-7ZM11 13 22 2',
  next: 'M4 12h15m-6-6 6 6-6 6',
  update: 'M20 8a8 8 0 0 0-14-2L3 9m0-6v6h6m-5 7a8 8 0 0 0 14 2l3-3m0 6v-6h-6',
}

function RecoveryIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  )
}

function RecoveryButton({ busy, disabled, icon, idle, working }: {
  busy: boolean
  disabled?: boolean
  icon: keyof typeof icons
  idle: string
  working: string
}) {
  return (
    <>
      <button className="auth-primary" type="submit" disabled={busy || disabled} aria-busy={busy}>
        {busy ? <span className="auth-spinner" aria-hidden="true" /> : <RecoveryIcon name={icon} />}
        {busy ? working : idle}
      </button>
      <span className="sr-only" role="status">{busy ? working : ''}</span>
    </>
  )
}

export function RecoveryBackLink() {
  return <Link className="auth-text-button recovery-back" to="/login"><span aria-hidden="true">←</span> Volver al inicio de sesión</Link>
}

export function RequestRecoveryStep({ email, busy, interrupted, onRequest }: {
  email: string
  busy: boolean
  interrupted: boolean
  onRequest: (email: string) => void
}) {
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('email')
    if (!(field instanceof HTMLInputElement)) return
    const normalized = normalizeEmail(field.value)
    if (isEmail(normalized)) {
      onRequest(normalized)
    } else {
      setError(normalized ? 'Ingresa un correo electrónico válido.' : 'Ingresa tu correo electrónico.')
      field.focus()
    }
  }

  return (
    <>
      <p className="auth-subtitle">Ingresa tu correo electrónico para solicitar un código de verificación.</p>
      {interrupted && <p className="recovery-note" role="status">La solicitud anterior se perdió al recargar. Solicita un código nuevo.</p>}
      <form className="auth-form" aria-label="Solicitar recuperación" noValidate onSubmit={submit}>
        <div className="auth-field">
          <label htmlFor="recovery-email"><RecoveryIcon name="mail" />Correo electrónico</label>
          <input id="recovery-email" name="email" type="email" autoComplete="email" autoCapitalize="none"
            placeholder="correo@ejemplo.com" defaultValue={email} spellCheck={false} required
            aria-invalid={Boolean(error)} aria-describedby={error ? 'recovery-email-error' : undefined} onInput={() => setError('')} />
          {error && <p className="auth-field-error" id="recovery-email-error" role="alert">{error}</p>}
        </div>
        <RecoveryButton busy={busy} icon="send" idle="Enviar código" working="Generando código…" />
      </form>
      <div className="auth-divider" aria-hidden="true" />
      <RecoveryBackLink />
      <p className="recovery-footnote">Simulación frontend. No se ha enviado ningún correo electrónico.</p>
    </>
  )
}

export function VerifyCodeStep({ request, busy, resending, error, onVerify, onResend, onBack, clearError }: {
  request: RecoveryRequest
  busy: boolean
  resending: boolean
  error: string
  onVerify: (code: string) => void
  onResend: () => void
  onBack: () => void
  clearError: () => void
}) {
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState(false)
  const [now, setNow] = useState(Date.now)
  const seconds = Math.max(0, Math.ceil((request.resendAt - now) / 1000))
  const remaining = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  const codeError = error || (touched && code.length < 6 ? 'Ingresa los 6 dígitos del código.' : undefined)

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= request.resendAt) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [request.resendAt])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (code.length === 6) onVerify(code)
  }

  return (
    <>
      <p className="auth-subtitle">Ingresa el código de 6 dígitos para continuar con la recuperación de tu cuenta.</p>
      <p className="recovery-destination">{request.maskedEmail}</p>
      <p className="recovery-note" role="status">Si el correo está asociado a una cuenta activa, podrás continuar con la recuperación.</p>
      <form className="auth-form" aria-label="Verificar código" noValidate onSubmit={submit}>
        <VerificationCodeInput code={code} error={codeError} disabled={busy}
          onChange={value => { setCode(value); setTouched(false); clearError() }} onBlur={() => setTouched(true)} />
        <RecoveryButton busy={busy && !resending} disabled={busy || code.length !== 6} icon="next" idle="Continuar" working="Verificando…" />
      </form>
      <p className="recovery-resend">
        ¿No recibiste el código?{' '}
        <button className="auth-text-button" type="button" disabled={seconds > 0 || busy} onClick={onResend}>
          {resending ? 'Generando código…' : 'Reenviar código'}
        </button>
        {seconds > 0 && <span className="recovery-timer" aria-live="off"> en {remaining}</span>}
      </p>
      {import.meta.env.DEV && request.demoCode && (
        <details className="auth-demo">
          <summary>Código de demostración
            <svg className="auth-icon auth-demo-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="auth-demo-content">
            <p>Simulación frontend. No se ha enviado ningún correo electrónico.</p>
            <code className="recovery-demo-code">{request.demoCode}</code>
          </div>
        </details>
      )}
      <div className="auth-divider" aria-hidden="true" />
      <button className="auth-text-button recovery-back" type="button" onClick={onBack} disabled={busy}><span aria-hidden="true">←</span> Volver</button>
    </>
  )
}

export function ResetPasswordStep({ busy, onReset, onBack }: {
  busy: boolean
  onReset: (password: string, confirmation: string) => void
  onBack: () => void
}) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<ReturnType<typeof validatePasswordFields>>({})
  const { longEnough, matches } = passwordRequirements(password, confirmation)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = event.currentTarget.elements
    const passwordField = fields.namedItem('password')
    const confirmationField = fields.namedItem('confirmPassword')
    if (!(passwordField instanceof HTMLInputElement) || !(confirmationField instanceof HTMLInputElement)) return
    const next = validatePasswordFields(passwordField.value, confirmationField.value)
    setErrors(next)
    if (next.password || next.confirmPassword) {
      (next.password ? passwordField : confirmationField).focus()
      return
    }
    onReset(passwordField.value, confirmationField.value)
  }

  return (
    <>
      <p className="auth-subtitle">Ingresa tu nueva contraseña para volver a iniciar sesión en MIKU51.</p>
      <form className="auth-form" aria-label="Crear nueva contraseña" noValidate onSubmit={submit}
        onInput={event => {
          const input = event.target
          if (!(input instanceof HTMLInputElement)) return
          if (input.name === 'password') setPassword(input.value)
          if (input.name === 'confirmPassword') setConfirmation(input.value)
        }}>
        <PasswordInput id="recovery-password" label="Nueva contraseña" visibilityLabel="nueva contraseña"
          autoComplete="new-password" minLength={minimumPasswordLength} error={errors.password} onInput={() => setErrors({})} />
        <PasswordInput id="recovery-confirm" name="confirmPassword" label="Confirmar nueva contraseña" visibilityLabel="confirmación de nueva contraseña"
          autoComplete="new-password" error={errors.confirmPassword} onInput={() => setErrors({})} />
        <ul className="recovery-requirements" aria-label="Requisitos de la contraseña">
          {[
            { met: longEnough, label: `Mínimo de ${minimumPasswordLength} caracteres.` },
            { met: matches, label: 'Las contraseñas deben coincidir.' },
          ].map(({ met, label }) => (
            <li key={label} data-met={met}>
              <span aria-hidden="true">{met ? '✓' : '○'}</span>
              <span className="sr-only">{met ? 'Cumplido. ' : 'Pendiente. '}</span>
              {label}
            </li>
          ))}
        </ul>
        <RecoveryButton busy={busy} icon="update" idle="Actualizar contraseña" working="Actualizando contraseña…" />
      </form>
      <div className="auth-divider" aria-hidden="true" />
      <button className="auth-text-button recovery-back" type="button" onClick={onBack} disabled={busy}><span aria-hidden="true">←</span> Volver a solicitar un código</button>
    </>
  )
}

export function RecoverySuccessStep() {
  return (
    <>
      <p className="auth-subtitle">Tu contraseña se ha cambiado correctamente. Ahora puedes iniciar sesión con tu nueva contraseña.</p>
      <Link className="auth-primary recovery-login" to="/login">Ir a iniciar sesión</Link>
    </>
  )
}
