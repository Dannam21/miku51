import { shiftDate } from './dates'

// Temporary Issue #11 source. Money is stored in céntimos as in #9 and #10.
// Recipe and transaction quantities use each ingredient's registered unit.
type Ingredient = { id: string; name: string; category: string; unit: 'kg' | 'L' | 'ud.'
  stock: number; minimum: number; basePrice: number }
const ingredients: Ingredient[] = [
  { id: 'res', name: 'Carne de res', category: 'Carnes', unit: 'kg', stock: 15, minimum: 6, basePrice: 3800 },
  { id: 'pescado', name: 'Pescado fresco', category: 'Pescados', unit: 'kg', stock: 3, minimum: 4, basePrice: 6800 },
  { id: 'papa', name: 'Papa amarilla', category: 'Tubérculos', unit: 'kg', stock: 25, minimum: 8, basePrice: 480 },
  { id: 'aji', name: 'Ají amarillo', category: 'Hortalizas', unit: 'kg', stock: 0, minimum: 2, basePrice: 1150 },
  { id: 'limon', name: 'Limón', category: 'Frutas', unit: 'kg', stock: 4, minimum: 4, basePrice: 510 },
  { id: 'aceite', name: 'Aceite', category: 'Abarrotes', unit: 'L', stock: 9, minimum: 3, basePrice: 1040 },
  { id: 'maiz', name: 'Maíz morado', category: 'Cereales', unit: 'kg', stock: 7, minimum: 2, basePrice: 860 },
]
type Dish = { id: string; name: string; category: string; salePrice: number; recipe: { ingredientId: string; quantity: number }[] }
const line = (ingredientId: string, quantity: number) => ({ ingredientId, quantity })
const dishes: Dish[] = [
  { id: 'lomo', name: 'Lomo saltado', category: 'Fondos', salePrice: 3850, recipe: [line('res', .23), line('papa', .18), line('aceite', .03)] },
  { id: 'ceviche', name: 'Ceviche clásico', category: 'Entradas', salePrice: 4200, recipe: [line('pescado', .32), line('limon', .15), line('aji', .02)] },
  { id: 'anticucho', name: 'Anticuchos de res', category: 'Entradas', salePrice: 1450, recipe: [line('res', .29), line('papa', .17)] },
  { id: 'sudado', name: 'Sudado norteño', category: 'Fondos', salePrice: 2800, recipe: [line('pescado', .43), line('aji', .03)] },
  { id: 'chicha', name: 'Chicha morada', category: 'Bebidas', salePrice: 750, recipe: [line('maiz', .09), line('limon', .02)] },
]
const suppliers = ['Mercado Santa Anita', 'Productores del Valle', 'Distribuidora "Costa", Perú']
const methods = ['Efectivo', 'Tarjeta', 'Yape/Plin'] as const

export function createReportsMock(today: string) {
  const days = Array.from({ length: 91 }, (_, offset) => shiftDate(today, -offset))
  // Use absolute calendar days as seeds so past transactions survive a change of cutoff.
  const seed = (day: string) => Math.floor(Date.parse(day) / 86400000)
  const priceAt = (ingredient: Ingredient, day: string) => ingredient.basePrice + (seed(day) % 7) * 3
  const purchases = days.flatMap(day => [0, 1].map(group => ({
    id: 'C-' + day + '-' + group, day, supplier: suppliers[(seed(day) + group) % suppliers.length],
    lines: ingredients.filter((_, i) => i % 2 === group).map(i => ({
      ingredientId: i.id, quantity: 3 + (seed(day) + i.id.length) % 15, price: priceAt(i, day),
    })),
  })))
  const waste = days.map(day => {
    const ingredient = ingredients[seed(day) % ingredients.length]
    return { id: 'M-' + day, day, ingredientId: ingredient.id, quantity: (2 + seed(day) % 9) / 10,
      price: priceAt(ingredient, day), reason: ['Deterioro', 'Recorte de preparación', 'Caducidad'][seed(day) % 3] }
  })
  const orders = days.flatMap(day => Array.from({ length: 8 + seed(day) % 9 }, (_, i) => {
    const dish = dishes[(seed(day) + i) % dishes.length]
    const items = [{ name: dish.name, quantity: 1 + i % 3, unitPrice: dish.salePrice }]
    return { id: 'V-' + day + '-' + i, date: day + 'T' + (11 + i % 11) + ':15:00-05:00',
      mesa: 1 + i % 8, items, payment: methods[i % 3], status: i === 1 ? 'cancelled' : 'completed',
      total: items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) }
  }))
  return { today, ingredients, dishes, purchases, waste, orders }
}
export type ReportsData = ReturnType<typeof createReportsMock>
