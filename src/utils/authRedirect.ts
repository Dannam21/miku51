import { hasPermission, type RoutePermission } from '../config/permissions'

export interface AuthReturnRoute extends RoutePermission {
  path: string
}

function internalPath(destination: unknown): string | undefined {
  if (typeof destination !== 'string' || !destination.startsWith('/') || destination.startsWith('//') ||
      /[\\\s]/.test(destination)) return
  if ([...destination].some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return
  const [path] = destination.split(/[?#]/, 1)
  return ['/login', '/register', '/forgot-password'].includes(path) ? undefined : path
}

export function resolveAuthReturn(state: unknown, role: unknown, routes: readonly AuthReturnRoute[]): string | undefined {
  if (typeof state !== 'object' || state === null || !Object.hasOwn(state, 'returnTo') || !('returnTo' in state)) return
  const destination = state.returnTo
  const path = internalPath(destination)
  const authorized = routes.filter(route =>
    internalPath(route.path) === route.path && hasPermission(role, route.module, route.action))
  if (typeof destination === 'string' && authorized.some(route => route.path === path)) return destination
  return authorized[0]?.path
}
