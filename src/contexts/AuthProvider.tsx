import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import type { AuthContextValue, AuthSession, LoginCredentials } from '../types/auth'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const [session, setSession] = useState<AuthSession | null>()
  const [initialDemo] = useState(demo)
  const sessionChanged = useRef(false)

  useEffect(() => {
    let cancelled = false
    // Skip StrictMode's discarded setup and give explicit login/logout priority over restore.
    queueMicrotask(() => {
      if (!cancelled && !sessionChanged.current) setSession(authService.restoreSession({ demo: initialDemo }))
    })
    return () => { cancelled = true }
  }, [initialDemo])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const nextSession = await authService.login(credentials)
    sessionChanged.current = true
    setSession(nextSession)
    return nextSession
  }, [])

  const logout = useCallback(() => {
    sessionChanged.current = true
    authService.logout()
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    restaurant: session?.restaurant ?? null,
    session: session ?? null,
    isAuthenticated: Boolean(session),
    isLoading: session === undefined,
    login,
    register: authService.register,
    logout,
  }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
