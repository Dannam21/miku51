import type { RegistrationResult } from '../types/auth'
import type { PasswordVerifier } from './registrationPassword'
import { isEmail, normalizeEmail } from './registrationValidation'

const registryKey = 'miku51.auth.registrations.v1'

export interface RegisteredAccount extends RegistrationResult {
  verifier: PasswordVerifier
}

export class RegistrationStorageError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isRegisteredAccount(value: unknown): value is RegisteredAccount {
  if (!isRecord(value)) return false
  const { user, restaurant, verifier } = value
  if (!isRecord(user) || !isRecord(restaurant) || !isRecord(verifier)) return false
  const branches: unknown = restaurant.branches
  if (!Array.isArray(branches) || branches.length !== 1 || !isRecord(branches[0])) return false
  const [branch] = branches

  return isNonEmptyString(user.id) && user.id.startsWith('user-') && isNonEmptyString(user.name) &&
    typeof user.email === 'string' && isEmail(user.email) && user.email === normalizeEmail(user.email) &&
    typeof user.phone === 'string' && /^\+51\d{9}$/.test(user.phone) && user.role === 'Admin' && user.status === 'Active' &&
    isNonEmptyString(restaurant.id) && restaurant.id.startsWith('restaurant-') && user.restaurantId === restaurant.id &&
    isNonEmptyString(restaurant.name) && isNonEmptyString(restaurant.location) && isNonEmptyString(restaurant.type) &&
    (restaurant.ruc === undefined || (typeof restaurant.ruc === 'string' && /^\d{11}$/.test(restaurant.ruc))) &&
    isNonEmptyString(branch.id) && branch.id.startsWith('branch-') && branch.id === restaurant.mainBranchId && user.branchId === branch.id &&
    isNonEmptyString(branch.name) && isNonEmptyString(branch.location) && isNonEmptyString(branch.label) &&
    typeof verifier.salt === 'string' && /^[0-9a-f]{32}$/.test(verifier.salt) &&
    typeof verifier.digest === 'string' && /^[0-9a-f]{64}$/.test(verifier.digest)
}

export function readRegisteredAccounts(): RegisteredAccount[] {
  try {
    const raw = localStorage.getItem(registryKey)
    if (raw === null) return []
    const accounts: unknown = JSON.parse(raw)
    if (!Array.isArray(accounts) || !accounts.every(isRegisteredAccount)) throw new Error()

    const emails = new Set<string>()
    const ids = new Set<string>()
    for (const { user, restaurant } of accounts) {
      if (emails.has(user.email) || ids.has(user.id) || ids.has(restaurant.id) || ids.has(restaurant.mainBranchId)) throw new Error()
      emails.add(user.email)
      ids.add(user.id)
      ids.add(restaurant.id)
      ids.add(restaurant.mainBranchId)
    }
    return accounts
  } catch {
    throw new RegistrationStorageError('No pudimos leer las cuentas guardadas en este navegador.')
  }
}

export async function saveRegisteredAccount(account: RegisteredAccount): Promise<boolean> {
  function save() {
    const accounts = readRegisteredAccounts()
    if (accounts.some(existing => existing.user.email === account.user.email)) return false
    // A single write commits the administrator, restaurant and branch together.
    localStorage.setItem(registryKey, JSON.stringify([...accounts, account]))
    return true
  }

  try {
    return navigator.locks ? await navigator.locks.request(registryKey, save) : save()
  } catch {
    throw new RegistrationStorageError('No pudimos guardar la cuenta en este navegador. Revisa el almacenamiento e inténtalo de nuevo.')
  }
}
