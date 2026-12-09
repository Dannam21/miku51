import { findAuthAccount, type AuthAccount } from './authAccounts'
import { createPasswordVerifier } from '../utils/registrationPassword'
import { markRecoveryInProgress, saveDemoVerifier } from '../utils/passwordRecoveryStorage'
import { RegistrationStorageError, replaceRegisteredVerifier } from '../utils/registrationStorage'
import { isEmail, normalizeEmail, validatePasswordFields } from '../utils/registrationValidation'

const codeLifetime = 5 * 60_000
const resendDelay = 60_000
const maximumAttempts = 5
const authorizationLifetime = 5 * 60_000

const messages = {
  unavailable: 'La recuperación solo está disponible en el entorno de demostración.',
  email: 'Ingresa un correo electrónico válido.',
  invalid: 'La solicitud de recuperación ya no es válida. Vuelve a empezar.',
  incomplete: 'Ingresa los 6 dígitos del código.',
  incorrect: 'El código es incorrecto. Revisa los dígitos e inténtalo de nuevo.',
  expired: 'El código venció. Solicita uno nuevo.',
  attempts: 'Alcanzaste el límite de 5 intentos. Solicita un nuevo código.',
  cooldown: 'Aún debes esperar para reenviar el código.',
  authorization: 'La autorización venció. Vuelve a solicitar un código.',
  password: 'Revisa los requisitos de la nueva contraseña.',
  processing: 'La contraseña ya se está actualizando.',
  storage: 'No pudimos guardar la contraseña en este navegador. Inténtalo de nuevo.',
} as const

export class PasswordRecoveryError extends Error {
  readonly code: keyof typeof messages

  constructor(code: keyof typeof messages) {
    super(messages[code])
    this.name = 'PasswordRecoveryError'
    this.code = code
  }
}

export interface RecoveryRequest {
  id: string
  maskedEmail: string
  resendAt: number
  demoCode?: string
}

type RecoveryAccount = { id: string; kind: AuthAccount['kind'] }
type Pending = {
  status: 'pending'
  id: string
  email: string
  account?: RecoveryAccount
  code: string
  createdAt: number
  expiresAt: number
  resendAt: number
  attempts: number
}
type Verified = {
  status: 'verified' | 'updating'
  id: string
  email: string
  account: RecoveryAccount
  authorizedUntil: number
}

// Only one challenge lives in this tab. Dropping it invalidates or consumes it.
let challenge: Pending | Verified | null = null

function allowSimulation() {
  if (!import.meta.env.DEV) throw new PasswordRecoveryError('unavailable')
}

function secureCode(previous?: string) {
  const range = 1_000_000
  const limit = Math.floor(2 ** 32 / range) * range
  const random = new Uint32Array(1)
  for (;;) {
    const [value] = crypto.getRandomValues(random)
    if (value >= limit) continue
    const code = String(value % range).padStart(6, '0')
    if (code !== previous) return code
  }
}

function publicRequest(pending: Pending): RecoveryRequest {
  const separator = pending.email.lastIndexOf('@')
  const prefix = pending.email.slice(0, Math.min(2, Math.max(0, separator - 1)))
  return {
    id: pending.id,
    maskedEmail: `${prefix}***${pending.email.slice(separator)}`,
    resendAt: pending.resendAt,
    demoCode: import.meta.env.DEV && pending.account ? pending.code : undefined,
  }
}

function issue(email: string, priorCode?: string): RecoveryRequest {
  const found = findAuthAccount(email)
  const now = Date.now()
  const pending: Pending = {
    status: 'pending',
    id: crypto.randomUUID(),
    email,
    account: found?.user.status === 'Active' ? { id: found.user.id, kind: found.kind } : undefined,
    code: secureCode(priorCode),
    createdAt: now,
    expiresAt: now + codeLifetime,
    resendAt: now + resendDelay,
    attempts: 0,
  }
  challenge = pending
  markRecoveryInProgress(true)
  return publicRequest(pending)
}

function pendingChallenge(id: string): Pending {
  if (challenge?.status !== 'pending' || challenge.id !== id) throw new PasswordRecoveryError('invalid')
  return challenge
}

function cancel(id?: string) {
  if (id && challenge?.id !== id) return
  challenge = null
  markRecoveryInProgress(false)
}

export const passwordRecoveryService = {
  request(email: string) {
    allowSimulation()
    const normalized = normalizeEmail(email)
    if (!isEmail(normalized)) throw new PasswordRecoveryError('email')
    const previous = challenge?.status === 'pending' && challenge.email === normalized ? challenge : undefined
    if (previous && Date.now() < previous.resendAt) return publicRequest(previous)
    return issue(normalized, previous?.code)
  },

  resend(id: string) {
    allowSimulation()
    const pending = pendingChallenge(id)
    if (Date.now() < pending.resendAt) throw new PasswordRecoveryError('cooldown')
    return issue(pending.email, pending.code)
  },

  verify(id: string, code: string) {
    allowSimulation()
    const pending = pendingChallenge(id)
    const now = Date.now()
    if (now >= pending.expiresAt) throw new PasswordRecoveryError('expired')
    if (pending.attempts >= maximumAttempts) throw new PasswordRecoveryError('attempts')
    if (!/^\d{6}$/.test(code)) throw new PasswordRecoveryError('incomplete')
    if (!pending.account || pending.code !== code) {
      pending.attempts += 1
      throw new PasswordRecoveryError(pending.attempts >= maximumAttempts ? 'attempts' : 'incorrect')
    }
    challenge = {
      status: 'verified', id, email: pending.email, account: pending.account, authorizedUntil: now + authorizationLifetime,
    }
  },

  async reset(id: string, password: string, confirmation: string): Promise<void> {
    allowSimulation()
    if (!challenge || challenge.id !== id || challenge.status === 'pending') throw new PasswordRecoveryError('invalid')
    const authorized = challenge
    if (authorized.status === 'updating') throw new PasswordRecoveryError('processing')
    if (Date.now() >= authorized.authorizedUntil) throw new PasswordRecoveryError('authorization')
    if (Object.keys(validatePasswordFields(password, confirmation)).length) throw new PasswordRecoveryError('password')

    const liveAccount = () => {
      const account = findAuthAccount(authorized.email)
      return account?.user.id === authorized.account.id && account.kind === authorized.account.kind && account.user.status === 'Active'
    }
    const canWrite = () => challenge === authorized && Date.now() < authorized.authorizedUntil
    authorized.status = 'updating'
    try {
      if (!liveAccount()) throw new PasswordRecoveryError('invalid')
      const verifier = await createPasswordVerifier(password)
      const updated = authorized.account.kind === 'demo'
        ? await saveDemoVerifier(authorized.account.id, verifier, canWrite)
        : await replaceRegisteredVerifier(authorized.account.id, authorized.email, verifier, canWrite)
      if (!updated) throw new PasswordRecoveryError(Date.now() >= authorized.authorizedUntil ? 'authorization' : 'invalid')
      if (challenge === authorized) cancel(id)
    } catch (error) {
      if (challenge === authorized) authorized.status = 'verified'
      if (error instanceof RegistrationStorageError) throw new PasswordRecoveryError('storage')
      throw error
    }
  },

  cancel,
}
