import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Icon } from '../../layout/Icon'
import { demoRestaurant } from '../../mocks/auth'
import { createCostsMock } from './costsMock'
import { createCostsService, marginThresholds, percentLabel, quantityLabel, soles } from './costsService'
import { formatDay, limaToday, monthStart } from './dates'
import { IngredientHistory } from './IngredientHistory'
import { Profitability } from './Profitability'
import './costs.css'

function average(values: (number | null)[]) {
  const known = values.filter((value): value is number => value !== null)
  return known.length ? known.reduce((sum, value) => sum + value, 0) / known.length : null
}

export default function CostsPage() {
  const { restaurant } = useAuth()
  const [{ today, service }] = useState(() => {
    const today = limaToday(new Date())
    const data = restaurant?.id === demoRestaurant.id ? createCostsMock(today)
      : { ingredients: [], dishes: [], purchases: [], suppliers: [], waste: [] }
    return { today, service: createCostsService(data) }
  })
  const dishes = service.profitability(today)
  const start = monthStart(today)
  const waste = service.wasteSummary({ start, end: today })
  const foodCost = average(dishes.map((dish) => dish.cost === null || dish.salePrice <= 0 ? null : dish.cost / dish.salePrice * 100))
  const maxLoss = Math.max(0, ...waste.rows.map((row) => row.loss ?? 0))
  const metrics = [
    { label: 'Costo promedio por plato', value: soles(average(dishes.map((dish) => dish.cost))), detail: `Costo de ingredientes / venta: ${percentLabel(foodCost)}`, icon: 'tag' },
    { label: 'Margen bruto promedio', value: percentLabel(average(dishes.map((dish) => dish.margin))), detail: 'Promedio de platos con costo calculable', icon: 'chart' },
    { label: 'Platos con bajo margen', value: String(dishes.filter((dish) => dish.margin !== null && dish.margin < marginThresholds.low).length), detail: `Menos del ${marginThresholds.low}%, incluidos los negativos`, icon: 'book' },
    { label: 'Costo perdido por mermas', value: soles(waste.total), detail: 'Registros del mes actual', icon: 'inventory' },
  ] as const

  return (
    <div className="costs-page">
      <div className="costs-page-heading">
        <h1>Costos y rentabilidad</h1>
        <p>Conoce cuánto cuesta producir y cuánto ganas por cada plato.</p>
      </div>
      <section className="costs-kpis" aria-label="Indicadores de costos">
        {metrics.map(({ label, value, detail, icon }) => (
          <article className="costs-card costs-kpi" key={label}>
            <div><h2>{label}</h2><span aria-hidden="true"><Icon name={icon} /></span></div>
            <strong>{value}</strong><p>{detail}</p>
          </article>
        ))}
      </section>
      <Profitability dishes={dishes} />
      <IngredientHistory service={service} today={today} />
      <section className="costs-card costs-waste" aria-labelledby="costs-waste-title">
        <div className="costs-section-head">
          <div><h2 id="costs-waste-title">Resumen de mermas</h2><p>{formatDay(start)} – {formatDay(today)}</p></div>
          <div className="costs-waste-total"><span>Costo total perdido</span><strong>{soles(waste.total)}</strong></div>
        </div>
        {waste.rows.length ? <>
          <h3>Ingredientes con mayores pérdidas</h3>
          <ul>{waste.rows.slice(0, 5).map(({ ingredient, quantity, loss }) => (
            <li key={ingredient.id}>
              <div><strong>{ingredient.name}</strong><strong>{soles(loss)}</strong></div>
              <div className="costs-waste-track" aria-hidden="true">
                <span style={{ width: `${maxLoss && loss !== null ? loss / maxLoss * 100 : 0}%` }} />
              </div>
              <small>{quantityLabel(quantity)} {ingredient.unit} desperdiciados</small>
            </li>
          ))}</ul>
        </> : <p className="costs-empty">No hay mermas registradas este mes.</p>}
      </section>
    </div>
  )
}
