export const primaryLinks = [
  { path: '/', label: 'Inicio', icon: 'home' },
  { path: '/ventas', label: 'Ventas', icon: 'sales' },
  { path: '/carta', label: 'Carta', icon: 'book' },
  { path: '/costos', label: 'Costos', icon: 'tag' },
  { path: '/reportes', label: 'Reportes', icon: 'chart' },
  { path: '/equipo', label: 'Equipo', icon: 'team' },
  { path: '/agentes', label: 'Agentes', icon: 'agents' },
  { path: '/configuracion', label: 'Configuración', icon: 'settings' },
] as const

export const inventoryLinks = [
  { path: '/inventario/stock', label: 'Stock' },
  { path: '/inventario/compras', label: 'Compras' },
  { path: '/inventario/mermas', label: 'Mermas' },
  { path: '/inventario/conteo', label: 'Conteo de inventario' },
] as const
