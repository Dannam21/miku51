import { useEffect, useRef, useState } from 'react'
import { PasswordRecoveryError, passwordRecoveryService, type RecoveryRequest } from '../../services/passwordRecoveryService'
import { wasRecoveryInProgress } from '../../utils/passwordRecoveryStorage'
import { RegistrationStorageError } from '../../utils/registrationStorage'
import { AuthLayout } from './components/AuthLayout'
import { RecoveryBackLink, RecoverySuccessStep, RequestRecoveryStep, ResetPasswordStep, VerifyCodeStep } from './components/RecoverySteps'
import './forgot-password.css'

type RecoveryStep =
  | { kind: 'request'; email: string; interrupted: boolean }
  | { kind: 'verify'; email: string; request: RecoveryRequest }
  | { kind: 'reset'; email: string; id: string }
  | { kind: 'success' }

const titles = {
  request: 'Recupera tu contraseña',
  verify: 'Verifica tu código',
  reset: 'Crea una nueva contraseña',
  success: '¡Contraseña actualizada!',
}

function RecoveryFlow() {
  const [step, setStep] = useState<RecoveryStep>(() => ({ kind: 'request', email: '', interrupted: wasRecoveryInProgress() }))
  const [action, setAction] = useState<'request' | 'verify' | 'resend' | 'reset' | null>(null)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const activeId = useRef<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const errorNotice = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [step.kind])

  useEffect(() => {
    if (error) errorNotice.current?.focus()
  }, [error])

  useEffect(() => () => {
    if (activeId.current) passwordRecoveryService.cancel(activeId.current)
  }, [])

  async function run(next: NonNullable<typeof action>, task: () => void | Promise<void>) {
    if (inFlight.current) return
    inFlight.current = true
    setAction(next)
    setError('')
    try {
      await task()
    } catch (issue) {
      setError(issue instanceof PasswordRecoveryError || issue instanceof RegistrationStorageError
        ? issue.message
        : 'No pudimos completar la recuperación. Inténtalo de nuevo.')
    } finally {
      inFlight.current = false
      setAction(null)
    }
  }

  function showVerification(email: string, request: RecoveryRequest) {
    activeId.current = request.id
    setStep({ kind: 'verify', email, request })
  }

  function goBack(email: string) {
    if (inFlight.current) return
    if (activeId.current) passwordRecoveryService.cancel(activeId.current)
    activeId.current = null
    setError('')
    setStep({ kind: 'request', email, interrupted: false })
  }

  const busy = action !== null
  return (
    <section className={`recovery-step recovery-${step.kind}`} aria-labelledby="recovery-title">
      {step.kind === 'success' && (
        <span className="auth-session-icon recovery-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
        </span>
      )}
      <h1 className="auth-title auth-welcome" id="recovery-title" ref={heading} tabIndex={-1}>{titles[step.kind]}</h1>
      {step.kind === 'request' && (
        <RequestRecoveryStep email={step.email} interrupted={step.interrupted} busy={busy}
          onRequest={email => void run('request', () => showVerification(email, passwordRecoveryService.request(email)))} />
      )}
      {step.kind === 'verify' && (
        <VerifyCodeStep key={step.request.id} request={step.request} error={error} busy={busy} resending={action === 'resend'}
          clearError={() => setError('')} onBack={() => goBack(step.email)}
          onResend={() => void run('resend', () => showVerification(step.email, passwordRecoveryService.resend(step.request.id)))}
          onVerify={code => void run('verify', () => {
            passwordRecoveryService.verify(step.request.id, code)
            setStep({ kind: 'reset', email: step.email, id: step.request.id })
          })} />
      )}
      {step.kind === 'reset' && (
        <ResetPasswordStep busy={busy} onBack={() => goBack(step.email)}
          onReset={(password, confirmation) => void run('reset', async () => {
            await passwordRecoveryService.reset(step.id, password, confirmation)
            activeId.current = null
            setStep({ kind: 'success' })
          })} />
      )}
      {step.kind === 'success' && <RecoverySuccessStep />}
      {error && step.kind !== 'verify' && (
        <p className="auth-error recovery-service-error" ref={errorNotice} role="alert" tabIndex={-1}>{error}</p>
      )}
    </section>
  )
}

export function ForgotPasswordPage() {
  return (
    <AuthLayout>
      {import.meta.env.DEV ? <RecoveryFlow /> : (
        <section className="recovery-step" aria-labelledby="recovery-title">
          <h1 className="auth-title auth-welcome" id="recovery-title">{titles.request}</h1>
          <p className="auth-subtitle">La recuperación simulada solo está disponible en el entorno de demostración. No hay un servicio de envío de correos en esta versión.</p>
          <div className="auth-divider" aria-hidden="true" />
          <RecoveryBackLink />
        </section>
      )}
    </AuthLayout>
  )
}
