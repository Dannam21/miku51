import { recipeCost } from '../../utils/restaurantCosts'
import type { ReportsData } from './reportsMock'
import { inRange, limaDate, type Range } from './dates'

// Replace these source mappings when shared services land. #9 SaleOrder has no
// status and contains completed sales. The local extension also models cancellations.
export function periodOrders(data: ReportsData, range: Range) {
  return data.orders.filter(order => order.status === 'completed').map(order => ({
    ...order, day: limaDate(new Date(order.date)),
  })).filter(order => inRange(order.day, range))
}

export function currentInventory(data: ReportsData) {
  const costs = new Map<string, { day: string; price: number }>()
  for (const purchase of data.purchases) {
    for (const line of purchase.lines) {
      const previous = costs.get(line.ingredientId)
      if (purchase.day <= data.today && (!previous || previous.day < purchase.day)) {
        costs.set(line.ingredientId, { day: purchase.day, price: line.price })
      }
    }
  }
  return data.ingredients.map(i => ({
    ...i, price: costs.get(i.id)?.price ?? null,
    status: i.stock === 0 ? 'Agotado' : i.stock <= i.minimum ? 'Stock bajo' : 'Disponible',
  }))
}

// Compatible with #10 gross profit and margin semantics. Missing costs propagate.
export function dishCost(recipe: ReportsData['dishes'][number]['recipe'], prices: Map<string, number | null>) {
  if (!recipe.length) return null
  return recipeCost(recipe.map(line => {
    const price = prices.get(line.ingredientId)
    return price == null ? null : Math.round(line.quantity * price)
  }))
}
