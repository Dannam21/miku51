const inventory = '/inventario'

export const paths = {
  home: '/',
  sales: '/ventas',
  menu: '/carta',
  inventory,
  stock: `${inventory}/stock`,
  purchases: `${inventory}/compras`,
  waste: `${inventory}/mermas`,
  stockCount: `${inventory}/conteo`,
  costs: '/costos',
  reports: '/reportes',
  team: '/equipo',
  agents: '/agentes',
  settings: '/configuracion',
} as const

export const routePatterns = {
  inventory: `${paths.inventory}/*`,
  catchAll: '*',
} as const
