import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AuthError, authService } from '../services/authService'
import type { AuthContextValue, AuthSession, LoginCredentials } from '../types/auth'
import { saveUserId, sessionKey } from '../utils/authStorage'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const [session, setSession] = useState<AuthSession | null>()
  const [initialDemo] = useState(demo)
  const sessionRevision = useRef(0)

  useEffect(() => {
    let cancelled = false
    const initialRevision = sessionRevision.current

    function syncStoredSession() {
      sessionRevision.current += 1
      setSession(authService.restoreSession())
    }

    function onStorage(event: StorageEvent) {
      if ((event.key === sessionKey || event.key === null) && event.storageArea === window.localStorage) syncStoredSession()
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) syncStoredSession()
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', onPageShow)
    // Skip StrictMode's discarded setup and give explicit login/logout priority over restore.
    queueMicrotask(() => {
      if (!cancelled && sessionRevision.current === initialRevision) setSession(authService.restoreSession({ demo: initialDemo }))
    })
    return () => {
      cancelled = true
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [initialDemo])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const revision = sessionRevision.current
    const nextSession = await authService.login(credentials)
    if (sessionRevision.current !== revision) throw new AuthError('invalid-session', 'La sesión cambió. Intenta iniciar sesión de nuevo.')
    sessionRevision.current += 1
    saveUserId(nextSession.user.id)
    setSession(nextSession)
    return nextSession
  }, [])

  const logout = useCallback(() => {
    sessionRevision.current += 1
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
