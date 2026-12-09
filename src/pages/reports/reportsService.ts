import { grossMargin, grossProfit, marginThresholds } from '../../utils/restaurantCosts'
import { displayDate, inRange, type Range } from './dates'
import type { ReportsData } from './reportsMock'
import { currentInventory, dishCost, periodOrders } from './reportDataAdapter'
import { formatted, type Cell, type Format, type Report, type ReportType } from './types'

const col = (label: string, format: Format = 'text') => ({ label, format })
const metric = (label: string, value: Cell, format: Format = 'number') => ({ label, value, format })
const soles = (cents: number) => Math.round(cents) / 100
const loss = (w: ReportsData['waste'][number]) => Math.round(w.price * w.quantity)
const avg = (sum: number, count: number) => count ? sum / count : null
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

export function dailySummary(data: ReportsData) {
  const orders = periodOrders(data, { start: data.today, end: data.today })
  return [
    metric('Ventas de hoy', soles(sum(orders.map(o => o.total))), 'money'),
    metric('Pedidos de hoy', orders.length),
    metric('Costo de mermas', soles(sum(data.waste.filter(w => w.day === data.today).map(loss))), 'loss'),
    metric('Alertas de stock', currentInventory(data).filter(i => i.status !== 'Disponible').length),
  ]
}

function sales(data: ReportsData, range: Range): Report {
  const orders = periodOrders(data, range)
  const groups = new Map<string, { count: number; total: number }>()
  const payments = new Map<string, number>()
  const dishes = new Map<string, number>()
  for (const order of orders) {
    const group = groups.get(order.day) ?? { count: 0, total: 0 }
    group.count++
    group.total += order.total
    groups.set(order.day, group)
    payments.set(order.payment, (payments.get(order.payment) ?? 0) + order.total)
    for (const item of order.items) dishes.set(item.name, (dishes.get(item.name) ?? 0) + item.quantity)
  }
  const total = sum(orders.map(o => o.total))
  const ticket = orders.length ? soles(total / orders.length) : null
  return {
    columns: [col('Fecha'), col('Número de pedidos', 'number'), col('Importe de ventas', 'money'), col('Ticket promedio', 'money')],
    rows: [...groups].sort(([a], [b]) => b.localeCompare(a)).map(([day, g]) =>
      [displayDate(day), g.count, soles(g.total), soles(g.total / g.count)]),
    metrics: [metric('Ventas totales', soles(total), 'money'), metric('Número de pedidos', orders.length), metric('Ticket promedio', ticket, 'money')],
    totals: ['Total del periodo', orders.length, soles(total), ticket],
    details: [...payments].map(([label, value]) => ({ label, value: formatted(soles(value), 'money') }))
      .concat([...dishes].map(([label, qty]) => ({ label, value: qty + ' uds.' }))),
  }
}

function inventory(data: ReportsData, range: Range): Report {
  const items = inRange(data.today, range) ? currentInventory(data) : []
  const values = items.map(i => i.price === null ? null : Math.round(i.stock * i.price))
  const total = values.every(v => v !== null) ? soles(sum(values)) : null
  return {
    columns: [col('Ingrediente'), col('Categoría'), col('Stock disponible', 'number'), col('Unidad'),
      col('Stock mínimo', 'number'), col('Costo unitario', 'money'), col('Valor del stock', 'money'), col('Estado', 'status')],
    rows: items.map((i, index) => [i.name, i.category, i.stock, i.unit, i.minimum, i.price === null ? null : soles(i.price),
      values[index] === null ? null : soles(values[index]), i.status]),
    metrics: [metric('Total de ingredientes', items.length), metric('Stock bajo', items.filter(i => i.status === 'Stock bajo').length),
      metric('Agotados', items.filter(i => i.status === 'Agotado').length), metric('Valor del inventario', total, 'money')],
    totals: ['Valor del inventario', '', '', '', '', '', total, ''],
  }
}

function purchases(data: ReportsData, range: Range): Report {
  const records = data.purchases.filter(p => inRange(p.day, range))
  const ingredients = new Map(data.ingredients.map(i => [i.id, i]))
  let total = 0
  const rows = records.flatMap(p => p.lines.map(line => {
    const i = ingredients.get(line.ingredientId)!
    const amount = Math.round(line.quantity * line.price)
    total += amount
    return [displayDate(p.day), p.supplier, i.name, line.quantity, i.unit, soles(line.price), soles(amount)]
  }))
  return {
    columns: [col('Fecha'), col('Proveedor'), col('Ingrediente'), col('Cantidad', 'number'), col('Unidad'),
      col('Costo unitario', 'money'), col('Importe total', 'money')], rows,
    metrics: [metric('Importe de compras', soles(total), 'money'), metric('Número de compras', records.length),
      metric('Proveedores', new Set(records.map(p => p.supplier)).size)],
    totals: ['Total del periodo', '', '', '', '', '', soles(total)],
  }
}

function waste(data: ReportsData, range: Range): Report {
  const records = data.waste.filter(w => inRange(w.day, range))
  const ingredients = new Map(data.ingredients.map(i => [i.id, i]))
  const total = soles(sum(records.map(loss)))
  return {
    columns: [col('Fecha'), col('Ingrediente'), col('Cantidad desperdiciada', 'number'), col('Unidad'), col('Motivo'),
      col('Costo unitario', 'money'), col('Pérdida económica', 'loss')],
    rows: records.map(w => {
      const i = ingredients.get(w.ingredientId)!
      return [displayDate(w.day), i.name, w.quantity, i.unit, w.reason, soles(w.price), soles(loss(w))]
    }),
    metrics: [metric('Costo total perdido', total, 'loss'), metric('Registros de merma', records.length),
      metric('Ingredientes afectados', new Set(records.map(w => w.ingredientId)).size)],
    totals: ['Pérdida total', '', '', '', '', '', total],
  }
}

function profitability(data: ReportsData, range: Range): Report {
  const prices = new Map(currentInventory(data).map(i => [i.id, i.price]))
  const margins: number[] = []
  const dishes = inRange(data.today, range) ? data.dishes : []
  const rows = dishes.map(dish => {
    const cost = dishCost(dish.recipe, prices)
    const profit = grossProfit(dish.salePrice, cost)
    const margin = grossMargin(dish.salePrice, profit)
    if (margin !== null) margins.push(margin)
    const status = margin === null ? 'Sin datos' : margin < 0 ? 'Bajo · negativo'
      : margin < marginThresholds.low ? 'Bajo' : margin < marginThresholds.healthy ? 'Atención' : 'Saludable'
    return [dish.name, dish.category, soles(dish.salePrice), cost === null ? null : soles(cost),
      profit === null ? null : soles(profit), margin === null ? null : Number(margin.toFixed(2)), status]
  })
  const mean = avg(sum(margins), margins.length)
  return {
    columns: [col('Plato'), col('Categoría'), col('Precio de venta', 'money'), col('Costo de ingredientes', 'money'),
      col('Ganancia bruta unitaria', 'money'), col('Margen porcentual', 'percent'), col('Estado de rentabilidad', 'status')],
    rows, metrics: [metric('Margen bruto promedio', mean, 'percent'),
      metric('Costo de alimentos promedio', mean === null ? null : 100 - mean, 'percent'),
      metric('Platos con bajo margen', margins.filter(m => m < marginThresholds.low).length), metric('Platos analizados', margins.length)],
    totals: ['Margen promedio', '', '', '', '', mean, ''],
  }
}

const builders = { ventas: sales, inventario: inventory, compras: purchases, mermas: waste, rentabilidad: profitability }
export function buildReport(type: ReportType, data: ReportsData, range: Range) {
  return builders[type](data, range)
}
