import type { UserRole } from '../types/auth'

const grants = {
  manage: ['access', 'read', 'create', 'edit', 'delete'],
  read: ['access', 'read'],
  denied: [],
} as const

export type PermissionAction = typeof grants.manage[number]
type Grant = keyof typeof grants

const permissions = {
  home: { Admin: 'read', Waiter: 'read', Kitchen: 'read' },
  sales: { Admin: 'manage', Waiter: 'read', Kitchen: 'denied' },
  menu: { Admin: 'manage', Waiter: 'read', Kitchen: 'read' },
  inventory: { Admin: 'manage', Waiter: 'denied', Kitchen: 'denied' },
  costs: { Admin: 'manage', Waiter: 'denied', Kitchen: 'denied' },
  reports: { Admin: 'manage', Waiter: 'denied', Kitchen: 'denied' },
  team: { Admin: 'manage', Waiter: 'denied', Kitchen: 'denied' },
  agents: { Admin: 'manage', Waiter: 'denied', Kitchen: 'denied' },
  settings: { Admin: 'manage', Waiter: 'denied', Kitchen: 'denied' },
} as const satisfies Record<string, Record<UserRole, Grant>>

export type PermissionModule = keyof typeof permissions

export interface RoutePermission {
  module: PermissionModule
  action?: PermissionAction
}

export function hasPermission(role: unknown, module: PermissionModule, action: PermissionAction = 'access') {
  if (typeof role !== 'string' || !Object.hasOwn(permissions, module)) return false
  const rules = permissions[module]
  if (!Object.hasOwn(rules, role)) return false
  return (grants[rules[role as UserRole]] as readonly PermissionAction[]).includes(action)
}
