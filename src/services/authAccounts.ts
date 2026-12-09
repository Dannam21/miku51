import { demoUsers } from '../mocks/auth'
import type { User } from '../types/auth'
import { readRegisteredAccounts, type RegisteredAccount } from '../utils/registrationStorage'

export type AuthAccount =
  | { kind: 'demo'; user: User }
  | { kind: 'registered'; user: User; registration: RegisteredAccount }

export function findAuthAccount(email: string): AuthAccount | undefined {
  const demo = demoUsers.find(user => user.email === email)
  if (demo) return { kind: 'demo', user: demo }
  const registration = readRegisteredAccounts().find(account => account.user.email === email)
  return registration && { kind: 'registered', user: registration.user, registration }
}
