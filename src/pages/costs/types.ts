import type { Unit } from '../../utils/restaurantCosts'

export type { Unit }
export type DayRange = { start: number; end: number }
export type Period = '7' | '30' | '3m' | '6m' | 'custom'

export type Ingredient = { id: string; name: string; unit: Unit }
export type RecipeLine = { ingredientId: string; quantity: number; unit: Unit }
export type Dish = { id: string; name: string; category: string; salePrice: number; recipe: RecipeLine[] }
export type Purchase = {
  id: string
  ingredientId: string
  day: number
  price: number
  unit: Unit
  supplierId: string
}
export type Waste = RecipeLine & { id: string; day: number }

// Monetary amounts are integer céntimos and dates are Lima calendar days.
export type CostsData = {
  ingredients: Ingredient[]
  dishes: Dish[]
  purchases: Purchase[]
  suppliers: { id: string; name: string }[]
  waste: Waste[]
}
