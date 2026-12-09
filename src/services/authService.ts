import { demoAdminId, demoPassword, demoRestaurant, demoUsers } from '../mocks/auth'
import type { AuthSession, LoginCredentials, User } from '../types/auth'
import { canStartDemo, clearUserId, disableDemo, readUserId, saveUserId } from '../utils/authStorage'

type AuthErrorCode = 'missing-fields' | 'invalid-credentials' | 'inactive-user' | 'invalid-session'

export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode, message: string) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

function sessionFor(user: User | undefined): AuthSession | null {
  if (!user || user.status !== 'Active' || user.restaurantId !== demoRestaurant.id) return null
  const restaurant = { ...demoRestaurant, branches: demoRestaurant.branches.map(branch => ({ ...branch })) }
  const branchId = user.branchId ?? restaurant.mainBranchId
  const branch = restaurant.branches.find(branch => branch.id === branchId) ?? null
  if (user.branchId && !branch) return null
  return { user: { ...user }, restaurant, branch }
}

export const authService = {
  login({ email, password }: LoginCredentials): AuthSession {
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !password.trim()) throw new AuthError('missing-fields', 'Ingresa tu correo electrónico y contraseña.')

    const user = demoUsers.find(user => user.email === normalizedEmail)
    if (!user || password !== demoPassword) throw new AuthError('invalid-credentials', 'El correo electrónico o la contraseña son incorrectos.')
    if (user.status !== 'Active') throw new AuthError('inactive-user', 'Esta cuenta está inactiva.')

    const session = sessionFor(user)
    if (!session) throw new AuthError('invalid-session', 'No se pudo iniciar la sesión de este restaurante.')
    saveUserId(session.user.id)
    return session
  },

  restoreSession({ demo = false } = {}): AuthSession | null {
    const userId = readUserId()
    if (userId === undefined) return null
    if (userId === null) {
      if (!demo || !canStartDemo()) return null
      const session = sessionFor(demoUsers.find(user => user.id === demoAdminId))
      if (session) saveUserId(session.user.id)
      return session
    }

    const session = sessionFor(demoUsers.find(user => user.id === userId))
    if (!session) clearUserId()
    return session
  },

  logout() {
    clearUserId()
    disableDemo()
  },
}
