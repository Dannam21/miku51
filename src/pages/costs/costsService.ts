import { convertQuantity, grossMargin, grossProfit, ingredientCost, priceChange, recipeCost, unitPrice } from './temporaryCalculations'
import type { CostsData, DayRange, Ingredient } from './types'

export const marginThresholds = { low: 30, healthy: 60 }
export const statusLabels = {
  healthy: 'Saludable', attention: 'En observación', low: 'Margen bajo', negative: 'Margen negativo', missing: 'Sin datos',
} as const
export type MarginStatus = keyof typeof statusLabels

function statusFor(margin: number | null): MarginStatus {
  if (margin === null) return 'missing'
  if (margin < 0) return 'negative'
  if (margin < marginThresholds.low) return 'low'
  return margin < marginThresholds.healthy ? 'attention' : 'healthy'
}

const moneyFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const qtyFormat = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 3 })
export const soles = (cents: number | null) => cents === null ? '—' : `${cents < 0 ? '−' : ''}S/ ${moneyFormat.format(Math.abs(cents) / 100)}`
export const quantityLabel = (amount: number) => qtyFormat.format(amount)
export const percentLabel = (amount: number | null) => amount === null ? '—' : `${amount.toFixed(1)}%`
export const signedSoles = (amount: number | null) => amount !== null && amount > 0 ? `+${soles(amount)}` : soles(amount)
export const signedPercent = (amount: number | null, unit = '%') => amount === null ? '—' : `${amount > 0 ? '+' : ''}${amount.toFixed(1)}${unit}`

export function createCostsService(data: CostsData) {
  const ingredientById = new Map(data.ingredients.map((item) => [item.id, item]))
  const supplierById = new Map(data.suppliers.map((item) => [item.id, item.name]))
  const purchases = [...data.purchases].sort((a, b) => a.day - b.day || a.id.localeCompare(b.id, undefined, { numeric: true }))
  const histories = new Map(data.ingredients.map((ingredient) => [ingredient.id,
    purchases.filter((purchase) => purchase.ingredientId === ingredient.id).flatMap((purchase) => {
      const normalized = unitPrice(purchase.price, purchase.unit, ingredient.unit)
      return normalized === null ? [] : [{
        ...purchase, price: normalized, unit: ingredient.unit, supplier: supplierById.get(purchase.supplierId) ?? '—',
      }]
    }),
  ]))
  const history = (id: string) => histories.get(id) ?? []
  const latestPrice = (id: string, day: number) => history(id).findLast((purchase) => purchase.day <= day)

  function profitability(day: number) {
    return data.dishes.map((dish) => {
      const lines = dish.recipe.map((line) => {
        const price = latestPrice(line.ingredientId, day)
        return {
          ...line, name: ingredientById.get(line.ingredientId)?.name ?? line.ingredientId,
          price: price?.price ?? null, priceUnit: price?.unit,
          cost: price ? ingredientCost(line.quantity, line.unit, price.price, price.unit) : null,
        }
      })
      const cost = recipeCost(lines.map((line) => line.cost))
      const profit = grossProfit(dish.salePrice, cost)
      const margin = grossMargin(dish.salePrice, profit)
      return { ...dish, lines, cost, profit, margin, status: statusFor(margin) }
    })
  }

  function priceHistory(id: string, range: DayRange) {
    const all = history(id)
    const rows = all.map((purchase, index) => ({
      ...purchase, change: priceChange(all[index - 1]?.price ?? null, purchase.price),
    })).filter((purchase) => purchase.day >= range.start && purchase.day <= range.end)
    const first = rows[0]
    const last = latestPrice(id, range.end)
    const change = priceChange(rows.length >= 2 ? first.price : null, last?.price ?? null)
    return { rows, first, last, change }
  }

  function recentChanges(range: DayRange) {
    return data.ingredients.flatMap((ingredient) => {
      const { change } = priceHistory(ingredient.id, range)
      return change.amount === null || change.amount === 0 ? [] : [{ ingredient, change }]
    }).sort((a, b) => Math.abs(b.change.amount ?? 0) - Math.abs(a.change.amount ?? 0))
  }

  function affectedDishes(ingredient: Ingredient, range: DayRange) {
    const { first, last, change } = priceHistory(ingredient.id, range)
    return data.dishes.flatMap((dish) => {
      const lines = dish.recipe.filter((line) => line.ingredientId === ingredient.id)
      if (!lines.length) return []
      const quantities = lines.map((line) => convertQuantity(line.quantity, line.unit, ingredient.unit))
      const quantity = quantities.every((value): value is number => value !== null)
        ? quantities.reduce((sum, value) => sum + value, 0) : null
      function costAt(price: number | undefined) {
        return price === undefined ? null : recipeCost(lines.map((line) =>
          ingredientCost(line.quantity, line.unit, price, ingredient.unit),
        ))
      }
      const before = costAt(change.amount === null ? undefined : first?.price)
      const after = costAt(last?.price)
      const impact = priceChange(before, after).amount
      return { id: dish.id, name: dish.name, quantity, before, after, impact,
        marginImpact: grossMargin(dish.salePrice, impact === null ? null : -impact) }
    })
  }

  function wasteSummary(range: DayRange) {
    const grouped = new Map<string, { ingredient: Ingredient; quantity: number; loss: number | null }>()
    for (const record of data.waste) {
      if (record.day < range.start || record.day > range.end) continue
      const ingredient = ingredientById.get(record.ingredientId)
      if (!ingredient) continue
      const quantity = convertQuantity(record.quantity, record.unit, ingredient.unit)
      if (quantity === null) continue
      const price = latestPrice(ingredient.id, record.day)
      const loss = price ? ingredientCost(record.quantity, record.unit, price.price, price.unit) : null
      const current = grouped.get(ingredient.id) ?? { ingredient, quantity: 0, loss: 0 }
      grouped.set(ingredient.id, { ingredient, quantity: current.quantity + quantity,
        loss: current.loss === null || loss === null ? null : current.loss + loss })
    }
    const rows = [...grouped.values()].sort((a, b) => (b.loss ?? -1) - (a.loss ?? -1))
    return { rows, total: recipeCost(rows.map((row) => row.loss)) }
  }

  return {
    ingredients: data.ingredients.filter((item) => history(item.id).length > 0),
    profitability, priceHistory, recentChanges, affectedDishes, wasteSummary,
  }
}

export type CostsService = ReturnType<typeof createCostsService>
export type DishProfitability = ReturnType<CostsService['profitability']>[number]
export type HistoryRow = ReturnType<CostsService['priceHistory']>['rows'][number]
