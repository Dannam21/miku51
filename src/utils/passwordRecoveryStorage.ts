import { isPasswordVerifier, type PasswordVerifier } from './registrationPassword'
import { RegistrationStorageError } from './registrationStorage'

const overrideKey = 'miku51.auth.demo-passwords.v1'
const flowKey = 'miku51.auth.recovery-in-progress.v1'

function readOverrides(): Record<string, PasswordVerifier> {
  try {
    const raw = localStorage.getItem(overrideKey)
    if (raw === null) return {}
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value) ||
        !Object.entries(value).every(([id, verifier]) => /^staff-\d+$/.test(id) && isPasswordVerifier(verifier))) throw new Error()
    return value as Record<string, PasswordVerifier>
  } catch {
    throw new RegistrationStorageError('No pudimos leer las credenciales de demostración en este navegador.')
  }
}

export function readDemoVerifier(userId: string) {
  return readOverrides()[userId]
}

export async function saveDemoVerifier(userId: string, verifier: PasswordVerifier, canWrite: () => boolean): Promise<boolean> {
  function save() {
    const overrides = readOverrides()
    if (!canWrite()) return false
    localStorage.setItem(overrideKey, JSON.stringify({ ...overrides, [userId]: verifier }))
    return true
  }
  try {
    return navigator.locks ? await navigator.locks.request(overrideKey, save) : save()
  } catch {
    throw new RegistrationStorageError('No pudimos guardar la contraseña de demostración en este navegador.')
  }
}

export function wasRecoveryInProgress(): boolean {
  try {
    return sessionStorage.getItem(flowKey) === '1'
  } catch {
    return false
  }
}

// Only the presence of an unfinished flow survives a refresh.
export function markRecoveryInProgress(active: boolean) {
  try {
    if (active) sessionStorage.setItem(flowKey, '1')
    else sessionStorage.removeItem(flowKey)
  } catch {
    // The in-memory challenge is independent of this hint.
  }
}
