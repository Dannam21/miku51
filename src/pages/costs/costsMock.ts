import type { CostsData, Dish, Ingredient, Purchase, RecipeLine } from './types'

const ingredients: Ingredient[] = [
  { id: 'res', name: 'Carne de res', unit: 'kg' },
  { id: 'pollo', name: 'Pollo', unit: 'kg' },
  { id: 'limon', name: 'Limón', unit: 'kg' },
  { id: 'arroz', name: 'Arroz', unit: 'kg' },
  { id: 'aceite', name: 'Aceite', unit: 'L' },
  { id: 'papa', name: 'Papa amarilla', unit: 'kg' },
  { id: 'cebolla', name: 'Cebolla roja', unit: 'kg' },
  { id: 'pescado', name: 'Pescado fresco', unit: 'kg' },
  { id: 'aji', name: 'Ají amarillo', unit: 'kg' },
  { id: 'maiz', name: 'Maíz morado', unit: 'kg' },
  { id: 'pan', name: 'Pan artesanal', unit: 'ud.' },
  { id: 'huacatay', name: 'Huacatay', unit: 'kg' },
]

const suppliers = [
  { id: 'mercado', name: 'Mercado Santa Anita' },
  { id: 'valle', name: 'Productores del Valle' },
  { id: 'costa', name: 'Distribuidora Costa' },
]

function line(ingredientId: string, quantity: number, unit: RecipeLine['unit'] = 'g'): RecipeLine {
  return { ingredientId, quantity, unit }
}

const dishes: Dish[] = [
  { id: 'lomo', name: 'Lomo saltado', category: 'Fondos', salePrice: 2600, recipe: [line('res', 220), line('papa', 180), line('cebolla', 85), line('arroz', 100), line('aceite', 30, 'ml')] },
  { id: 'ceviche', name: 'Ceviche clásico', category: 'Entradas', salePrice: 3300, recipe: [line('pescado', 350), line('limon', 210), line('cebolla', 90), line('aji', 25)] },
  { id: 'gallina', name: 'Ají de gallina', category: 'Fondos', salePrice: 2900, recipe: [line('pollo', 220), line('aji', 95), line('papa', 130), line('arroz', 100), line('pan', 1, 'ud.')] },
  { id: 'arroz-pollo', name: 'Arroz con pollo', category: 'Fondos', salePrice: 2750, recipe: [line('pollo', 260), line('arroz', 140), line('cebolla', 80), line('aceite', 28, 'ml')] },
  { id: 'causa', name: 'Causa limeña', category: 'Entradas', salePrice: 2350, recipe: [line('papa', 280), line('pollo', 120), line('limon', 65), line('aji', 40)] },
  { id: 'anticucho', name: 'Anticuchos de res', category: 'Entradas', salePrice: 1450, recipe: [line('res', 360), line('papa', 175), line('aji', 55), line('aceite', 55, 'ml')] },
  { id: 'chicha', name: 'Chicha morada', category: 'Bebidas', salePrice: 1050, recipe: [line('maiz', 130), line('limon', 35)] },
  { id: 'sudado', name: 'Sudado norteño', category: 'Fondos', salePrice: 3300, recipe: [line('pescado', 240), line('cebolla', 100), line('aji', 45), line('huacatay', 12)] },
]

const pricing = [
  [3300, 14], [1780, -5], [450, 6], [520, 0], [1040, 1], [480, -2],
  [530, 3], [6900, 12], [1190, -4], [850, 1],
] as const

export function createCostsMock(today: number): CostsData {
  const purchases = pricing.flatMap(([base, trend], index) => {
    const ingredient = ingredients[index]
    return Array.from({ length: 49 }, (_, step): Purchase => ({
      id: `compra-${ingredient.id}-${step}`,
      ingredientId: ingredient.id,
      day: today - 216 + step * 4 + Math.floor(step / 2) + (step > 0 && step < 48 ? (step + index) % 2 : 0),
      price: base + step * trend + (trend === 0 ? 0 : ((step * 13 + index) % 7 - 3) * 8),
      unit: ingredient.unit,
      supplierId: suppliers[(step + index) % suppliers.length].id,
    }))
  })
  purchases.push({ id: 'compra-pan-1', ingredientId: 'pan', day: today - 2, price: 180, unit: 'ud.', supplierId: 'mercado' })

  return {
    ingredients, dishes, suppliers, purchases,
    waste: Array.from({ length: 32 }, (_, index) => ({
      ...line(ingredients[index % 10].id, 90 + index * 83 % 750, index % 10 === 4 ? 'ml' : 'g'),
      id: `merma-${index + 1}`,
      day: today - (index * 3 % 36),
    })),
  }
}
