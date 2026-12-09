import { hasPermission } from '../config/permissions'
import type { AuthReturnRoute } from '../utils/authRedirect'
import { paths } from './paths'

export const adminHome: AuthReturnRoute = { path: paths.home, module: 'home' }

export const adminReturnRoutes: readonly AuthReturnRoute[] = [
  adminHome,
  { path: paths.sales, module: 'sales' },
  { path: paths.menu, module: 'menu', action: 'read' },
  { path: paths.inventory, module: 'inventory' },
  { path: paths.stock, module: 'inventory' },
  { path: paths.purchases, module: 'inventory' },
  { path: paths.waste, module: 'inventory' },
  { path: paths.stockCount, module: 'inventory' },
  { path: paths.costs, module: 'costs' },
  { path: paths.reports, module: 'reports' },
  { path: paths.team, module: 'team' },
  { path: paths.agents, module: 'agents' },
  { path: paths.settings, module: 'settings' },
]

export function canAccessAdminPath(role: unknown, path: string) {
  const route = adminReturnRoutes.find(item => item.path === path)
  return Boolean(route && hasPermission(role, route.module, route.action))
}
