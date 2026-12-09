export type NotificationCategory = 'low-stock' | 'out-of-stock' | 'purchase' | 'profitability' | 'waste' | 'team'

export type HeaderNotification = {
  id: string
  category: NotificationCategory
  title: string
  description: string
  date: string
  initiallyRead?: boolean
}

export const headerNotifications: readonly HeaderNotification[] = [
  { id: 'rocoto-stock', category: 'low-stock', title: 'Stock bajo de rocoto', description: 'El rocoto se encuentra por debajo del stock mínimo establecido.', date: '2026-12-08T10:15:00-05:00' },
  { id: 'quinoa-stock', category: 'out-of-stock', title: 'Quinua agotada', description: 'El inventario de quinua llegó a cero.', date: '2026-12-08T09:40:00-05:00' },
  { id: 'produce-purchase', category: 'purchase', title: 'Compra de verduras registrada', description: 'La compra de verduras ya figura en el registro de compras.', date: '2026-12-07T16:20:00-05:00' },
  { id: 'lomo-margin', category: 'profitability', title: 'Margen bajo en lomo saltado', description: 'El margen del plato quedó por debajo del objetivo.', date: '2026-12-07T11:30:00-05:00' },
  { id: 'tomato-waste', category: 'waste', title: 'Merma de tomates registrada', description: 'Se registró la merma de un lote de tomates.', date: '2026-12-06T15:10:00-05:00', initiallyRead: true },
  { id: 'team-role', category: 'team', title: 'Rol de equipo actualizado', description: 'Se actualizó el rol de un miembro del equipo.', date: '2026-12-06T09:00:00-05:00', initiallyRead: true },
]
