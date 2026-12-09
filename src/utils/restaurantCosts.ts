export type Unit = 'g' | 'kg' | 'ml' | 'L' | 'ud.'
export const marginThresholds = { low: 30, healthy: 60 }
const units = {
  g: { kind: 'mass', factor: 1 }, kg: { kind: 'mass', factor: 1000 },
  ml: { kind: 'volume', factor: 1 }, L: { kind: 'volume', factor: 1000 },
  'ud.': { kind: 'count', factor: 1 },
} as const

export function convertQuantity(quantity: number, from: Unit, to: Unit) {
  return units[from].kind === units[to].kind ? quantity * units[from].factor / units[to].factor : null
}

export function ingredientCost(quantity: number, unit: Unit, price: number, priceUnit: Unit) {
  const converted = convertQuantity(quantity, unit, priceUnit)
  return converted === null ? null : Math.round(converted * price)
}

export function unitPrice(price: number, from: Unit, to: Unit) {
  const quantity = convertQuantity(1, to, from)
  return quantity === null ? null : quantity * price
}

export function recipeCost(costs: (number | null)[]) {
  return costs.every((cost): cost is number => cost !== null) ? costs.reduce((sum, cost) => sum + cost, 0) : null
}

export function grossProfit(sale: number, cost: number | null) {
  return cost === null ? null : sale - cost
}

export function grossMargin(sale: number, profit: number | null) {
  return profit === null || sale <= 0 ? null : profit / sale * 100
}

export function priceChange(initial: number | null, latest: number | null) {
  const amount = initial === null || latest === null ? null : latest - initial
  return { amount, percent: amount === null || initial === null || initial <= 0 ? null : amount / initial * 100 }
}
