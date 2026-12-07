import { paths } from '../routes/paths'

export const inventorySection = { path: paths.inventory, label: 'Inventario' } as const

export const primaryLinks = [
  { path: paths.home, label: 'Inicio', icon: 'home' },
  { path: paths.sales, label: 'Ventas', icon: 'sales' },
  { path: paths.menu, label: 'Carta', icon: 'book' },
  { path: paths.costs, label: 'Costos', icon: 'tag' },
  { path: paths.reports, label: 'Reportes', icon: 'chart' },
  { path: paths.team, label: 'Equipo', icon: 'team' },
  { path: paths.agents, label: 'Agentes', icon: 'agents' },
  { path: paths.settings, label: 'Configuración', icon: 'settings' },
] as const

export const inventoryLinks = [
  { path: paths.stock, label: 'Stock' },
  { path: paths.purchases, label: 'Compras' },
  { path: paths.waste, label: 'Mermas' },
  { path: paths.stockCount, label: 'Conteo de inventario' },
] as const
