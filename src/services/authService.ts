import { demoAdminId, demoPassword, demoRestaurant, demoUsers } from '../mocks/auth'
import type { AuthSession, LoginCredentials, RegistrationData, RegistrationResult, Restaurant, RestaurantBranch, User } from '../types/auth'
import { canStartDemo, clearUserId, disableDemo, readUserId, saveUserId } from '../utils/authStorage'
import { createPasswordVerifier, verifyRegisteredPassword } from '../utils/registrationPassword'
import { readDemoVerifier } from '../utils/passwordRecoveryStorage'
import { readRegisteredAccounts, RegistrationStorageError, saveRegisteredAccount } from '../utils/registrationStorage'
import { normalizeEmail, validateRegistration, type RegistrationErrors } from '../utils/registrationValidation'
import { findAuthAccount } from './authAccounts'

type AuthErrorCode = 'missing-fields' | 'invalid-credentials' | 'inactive-user' | 'invalid-session' | 'storage'

export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode, message: string) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

export class RegistrationError extends Error {
  readonly fields: RegistrationErrors

  constructor(fields: RegistrationErrors) {
    super('Revisa los datos de registro.')
    this.fields = fields
  }
}

function duplicateEmail() {
  return new RegistrationError({ email: 'Este correo electrónico ya está registrado.' })
}

function sessionFor(user: User | undefined, establishment: Restaurant): AuthSession | null {
  if (!user || user.status !== 'Active' || user.restaurantId !== establishment.id) return null
  const restaurant = { ...establishment, branches: establishment.branches.map(branch => ({ ...branch })) }
  const branchId = user.branchId ?? restaurant.mainBranchId
  const branch = restaurant.branches.find(branch => branch.id === branchId) ?? null
  if (user.branchId && !branch) return null
  return { user: { ...user }, restaurant, branch }
}

export const authService = {
  async login({ email, password }: LoginCredentials): Promise<AuthSession> {
    const normalizedEmail = normalizeEmail(email)
    if (!normalizedEmail || !password.trim()) throw new AuthError('missing-fields', 'Ingresa tu correo electrónico y contraseña.')

    const invalidCredentials = new AuthError('invalid-credentials', 'El correo electrónico o la contraseña son incorrectos.')
    try {
      const account = findAuthAccount(normalizedEmail)
      if (!account) throw invalidCredentials
      const { user } = account
      const verifier = account.kind === 'demo' ? readDemoVerifier(user.id) : account.registration.verifier
      const matches = verifier ? await verifyRegisteredPassword(password, verifier) : password === demoPassword
      if (!matches) throw invalidCredentials
      if (user.status !== 'Active') throw new AuthError('inactive-user', 'Esta cuenta está inactiva.')
      const session = sessionFor(user, account.kind === 'demo' ? demoRestaurant : account.registration.restaurant)
      if (!session) throw new AuthError('invalid-session', 'No se pudo iniciar la sesión de este restaurante.')
      saveUserId(session.user.id)
      return session
    } catch (error) {
      if (error instanceof RegistrationStorageError) throw new AuthError('storage', error.message)
      throw error
    }
  },

  async register(registration: RegistrationData): Promise<RegistrationResult> {
    const validated = validateRegistration(registration)
    if (!validated.valid) throw new RegistrationError(validated.errors)
    const { adminName, email, phone, password, restaurantName, restaurantType, address, ruc } = validated.data

    if (demoUsers.some(user => user.email === email) || readRegisteredAccounts().some(account => account.user.email === email)) {
      throw duplicateEmail()
    }

    const verifier = await createPasswordVerifier(password)
    const branch: RestaurantBranch = {
      id: `branch-${crypto.randomUUID()}`, name: restaurantName, location: address, label: 'Sede principal',
    }
    const restaurant: Restaurant = {
      id: `restaurant-${crypto.randomUUID()}`, name: restaurantName, location: address,
      mainBranchId: branch.id, branches: [branch], type: restaurantType, ruc,
    }
    const user: User = {
      id: `user-${crypto.randomUUID()}`, name: adminName, email, phone, role: 'Admin', status: 'Active',
      restaurantId: restaurant.id, branchId: branch.id,
    }

    if (!await saveRegisteredAccount({ user, restaurant, verifier })) throw duplicateEmail()
    return { user, restaurant }
  },

  restoreSession({ demo = false } = {}): AuthSession | null {
    const userId = readUserId()
    if (userId === undefined) return null
    if (userId === null) {
      if (!demo || !canStartDemo()) return null
      const session = sessionFor(demoUsers.find(user => user.id === demoAdminId), demoRestaurant)
      if (session) saveUserId(session.user.id)
      return session
    }

    let session: AuthSession | null
    if (userId.startsWith('user-')) {
      try {
        const account = readRegisteredAccounts().find(account => account.user.id === userId)
        session = account ? sessionFor(account.user, account.restaurant) : null
      } catch {
        return null
      }
    } else {
      session = sessionFor(demoUsers.find(user => user.id === userId), demoRestaurant)
    }
    if (!session) clearUserId()
    return session
  },

  logout() {
    clearUserId()
    disableDemo()
  },
}
