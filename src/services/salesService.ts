import { paymentMethods, type SaleOrder } from '../mocks/sales'
import { dateInput, limaDay, limaTimeZone, type SalesRange } from './salesDates'

const limaHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: limaTimeZone, hour: '2-digit', hourCycle: 'h23',
})
const dayLabel = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'UTC', day: '2-digit', month: 'short',
})
const amount = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function soles(cents: number) {
  return `S/ ${amount.format(cents / 100)}`
}

export function filterOrders(orders: readonly SaleOrder[], { start, end }: SalesRange) {
  return orders.filter((order) => {
    const day = limaDay(new Date(order.date))
    return start <= day && day <= end
  })
}

export function getSummary(orders: readonly SaleOrder[]) {
  const total = orders.reduce((sum, order) => sum + order.total, 0)
  const count = orders.length
  return { total, count, average: count ? total / count : 0 }
}

export function percentageChange(current: number, previous: number) {
  return previous > 0 ? ((current - previous) / previous) * 100 : null
}

export function getSalesByHour(orders: readonly SaleOrder[]) {
  const totals = Array<number>(24).fill(0)
  for (const order of orders) totals[Number(limaHour.format(new Date(order.date)))] += order.total
  return totals.map((total, hour) => ({ label: `${String(hour).padStart(2, '0')}:00`, total }))
}

export function getSalesByDay(orders: readonly SaleOrder[], { start, end }: SalesRange) {
  const totals = new Map<number, number>()
  for (const order of orders) {
    const day = limaDay(new Date(order.date))
    totals.set(day, (totals.get(day) ?? 0) + order.total)
  }
  return Array.from({ length: end - start + 1 }, (_, index) => {
    const day = start + index
    return { label: dayLabel.format(new Date(dateInput(day))), total: totals.get(day) ?? 0 }
  })
}

export function getTopDishes(orders: readonly SaleOrder[]) {
  const dishes = new Map<string, { name: string; quantity: number; revenue: number }>()
  for (const order of orders) {
    for (const item of order.items) {
      const dish = dishes.get(item.name) ?? { name: item.name, quantity: 0, revenue: 0 }
      dish.quantity += item.quantity
      dish.revenue += item.quantity * item.unitPrice
      dishes.set(item.name, dish)
    }
  }
  return [...dishes.values()]
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue || a.name.localeCompare(b.name, 'es'))
    .slice(0, 5)
}

export function getPaymentBreakdown(orders: readonly SaleOrder[]) {
  const { total } = getSummary(orders)
  return paymentMethods.map((method) => {
    const subtotal = orders.reduce((sum, order) => sum + (order.payment === method ? order.total : 0), 0)
    return { method, total: subtotal, share: total ? subtotal / total * 100 : 0 }
  })
}

export function paginateOrders(orders: readonly SaleOrder[], page: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(orders.length / pageSize))
  const current = Math.max(1, Math.min(page, pageCount))
  const offset = (current - 1) * pageSize
  const sorted = [...orders].sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.id.localeCompare(b.id))
  return { page: current, pageCount, offset, items: sorted.slice(offset, offset + pageSize) }
}
