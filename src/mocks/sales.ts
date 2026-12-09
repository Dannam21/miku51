import { dateInput } from '../services/salesDates'

export const paymentMethods = ['Efectivo', 'Tarjeta', 'Yape/Plin'] as const
export type PaymentMethod = typeof paymentMethods[number]
export type SaleItem = { name: string; quantity: number; unitPrice: number }
export type SaleOrder = {
  id: string
  date: string
  mesa: number
  items: SaleItem[]
  total: number
  payment: PaymentMethod
}

const menu = [
  ['Lomo saltado', 3850], ['Ceviche', 4200], ['Ají de gallina', 2900],
  ['Arroz con pollo', 2750], ['Causa limeña', 1950], ['Anticuchos', 2550],
  ['Tallarines verdes', 3200], ['Chicha morada', 750],
] as const

export function createMockSales(today: number): SaleOrder[] {
  return Array.from({ length: 100 }, (_, offset) => {
    if ([12, 13, 35, 62].includes(offset)) return []
    const day = today - offset
    const count = offset === 0 ? 15 : offset === 1 ? 10 : 8 + (offset * 17 % 15)
    return Array.from({ length: count }, (_, index) => {
      const seed = offset * 23 + index * 11
      const [main, price] = menu[seed % 7]
      const [side, sidePrice] = menu[index % 3 === 0 && seed % 7 !== 4 ? 4 : 7]
      const items = [
        { name: main, quantity: 1 + seed % 4, unitPrice: price },
        { name: side, quantity: 1 + (index + offset) % 3, unitPrice: sidePrice },
      ]
      const hour = 11 + (index * 7 + offset) % 11
      const minute = String(seed * 3 % 60).padStart(2, '0')
      return {
        id: `V-${day}-${index + 1}`,
        date: `${dateInput(day)}T${hour}:${minute}:00-05:00`,
        mesa: 1 + seed % 14,
        items,
        total: items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
        payment: paymentMethods[(index + Math.floor(index / 3) + offset * 2) % paymentMethods.length],
      }
    })
  }).flat()
}
