import { useState } from 'react'
import { formatDay, inputDate, parseDay, periodRange } from './dates'
import { quantityLabel, signedPercent, signedSoles, soles, type CostsService } from './costsService'
import { PriceChart } from './PriceChart'
import type { DayRange, Ingredient, Period } from './types'

const periods = [
  ['7', 'Últimos 7 días'], ['30', 'Últimos 30 días'], ['3m', 'Últimos 3 meses'],
  ['6m', 'Últimos 6 meses'], ['custom', 'Personalizado'],
] as const

function Change({ amount, percent }: { amount: number | null; percent: number | null }) {
  if (amount === null) return <span className="costs-muted">Sin base de comparación</span>
  return <span className="costs-price-change" data-direction={Math.sign(amount)}>
    {signedSoles(amount)}{percent !== null && <small>{signedPercent(percent)}</small>}
  </span>
}

function RelatedDishes({ ingredient, service, range }: { ingredient: Ingredient; service: CostsService; range: DayRange }) {
  const dishes = service.affectedDishes(ingredient, range)
  return (
    <div className="costs-history-block">
      <h3>Platos afectados</h3>
      <p>Efecto de {ingredient.name.toLowerCase()} en el costo y el margen, con los demás costos constantes.</p>
      {dishes.length === 0 ? <p className="costs-empty">Ninguna receta usa este ingrediente.</p> : (
        <div className="costs-scroll" tabIndex={0} role="region" aria-label="Tabla de platos afectados">
          <table className="costs-table costs-impact-table">
            <thead><tr><th scope="col">Plato</th><th scope="col">Cantidad</th><th scope="col">Costo inicial</th>
              <th scope="col">Costo al cierre</th><th scope="col">Cambio en costo</th><th scope="col">Cambio en margen</th></tr></thead>
            <tbody>{dishes.map((dish) => (
              <tr key={dish.id}>
                <th scope="row">{dish.name}</th><td>{dish.quantity === null ? '—' : `${quantityLabel(dish.quantity)} ${ingredient.unit}`}</td>
                <td>{soles(dish.before)}</td><td>{soles(dish.after)}</td>
                <td data-direction={dish.impact === null ? undefined : Math.sign(dish.impact)}>{signedSoles(dish.impact)}</td>
                <td data-direction={dish.marginImpact === null ? undefined : -Math.sign(dish.marginImpact)}>{signedPercent(dish.marginImpact, ' pp')}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function IngredientHistory({ service, today }: { service: CostsService; today: number }) {
  const [selected, setSelected] = useState(service.ingredients[0]?.id ?? '')
  const [period, setPeriod] = useState<Period>('30')
  const [range, setRange] = useState(() => periodRange('30', today))
  const [start, setStart] = useState(inputDate(range.start))
  const [end, setEnd] = useState(inputDate(range.end))
  const [error, setError] = useState('')
  const ingredient = service.ingredients.find((item) => item.id === selected)
  const recent = service.recentChanges(periodRange('30', today))
  const history = service.priceHistory(selected, range)

  function selectPeriod(value: Period) {
    setPeriod(value)
    setError('')
    if (value === 'custom') {
      setStart(inputDate(range.start))
      setEnd(inputDate(range.end))
    } else {
      setRange(periodRange(value, today))
    }
  }

  return (
    <section className="costs-card costs-history" aria-labelledby="costs-history-title">
      <div className="costs-section-head">
        <div><h2 id="costs-history-title">Ingredientes con cambios de precio</h2>
          <p>Consulta la evolución de las compras y su impacto en tus recetas.</p></div>
      </div>
      {!ingredient ? <p className="costs-empty">No hay compras con precios disponibles.</p> : <>
        <div className="costs-recent">
          <h3>Cambios en los últimos 30 días</h3>
          {recent.length ? <div className="costs-changes" role="group" aria-label="Ingredientes con cambios recientes">
            {recent.map(({ ingredient: item, change }) => (
              <button type="button" aria-pressed={selected === item.id} key={item.id} onClick={() => setSelected(item.id)}>
                {item.name}<span data-direction={Math.sign(change.amount ?? 0)}>{signedPercent(change.percent)}</span>
              </button>
            ))}
          </div> : <p className="costs-muted">No hay variaciones comparables en los últimos 30 días.</p>}
        </div>
        <div className="costs-filters costs-history-filters">
          <label>Ingrediente<select value={selected} onChange={(event) => setSelected(event.target.value)}>
            {service.ingredients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>
          <label>Periodo<select value={period} onChange={(event) => selectPeriod(event.target.value as Period)}>
            {periods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
        </div>
        {period === 'custom' && <form className="costs-filters costs-custom" noValidate onSubmit={(event) => {
          event.preventDefault()
          const first = parseDay(start)
          const last = parseDay(end)
          if (first === null || last === null || first > last) {
            setError('Selecciona fechas válidas. La fecha inicial debe ser anterior o igual a la fecha final.')
            return
          }
          setError('')
          setRange({ start: first, end: last })
        }}>
          <label>Fecha inicial<input type="date" value={start} onChange={(event) => setStart(event.target.value)}
            aria-invalid={Boolean(error)} aria-describedby={error ? 'costs-date-error' : undefined} /></label>
          <label>Fecha final<input type="date" value={end} onChange={(event) => setEnd(event.target.value)}
            aria-invalid={Boolean(error)} aria-describedby={error ? 'costs-date-error' : undefined} /></label>
          <button className="costs-primary" type="submit">Aplicar</button>
          {error && <p id="costs-date-error" role="alert">{error}</p>}
        </form>}
        <p className="costs-applied" aria-live="polite">{formatDay(range.start)} – {formatDay(range.end)} · Precio por {ingredient.unit}</p>
        <dl className="costs-detail-metrics costs-history-metrics">
          <div><dt>Precio inicial</dt><dd>{soles(history.first?.price ?? null)}</dd>
            {history.first && <small>{formatDay(history.first.day)}</small>}</div>
          <div><dt>Último precio al cierre</dt><dd>{soles(history.last?.price ?? null)}</dd>
            {history.last && <small>{formatDay(history.last.day)}</small>}</div>
          <div><dt>Variación del periodo</dt><dd><Change {...history.change} /></dd></div>
        </dl>
        <PriceChart key={`${selected}-${range.start}-${range.end}`} rows={history.rows} />
        <RelatedDishes ingredient={ingredient} service={service} range={range} />
        <div className="costs-history-block">
          <h3>Historial de compras</h3>
          <p>{history.rows.length} {history.rows.length === 1 ? 'compra registrada' : 'compras registradas'}</p>
          {!history.rows.length ? <p className="costs-empty">No hay compras para el rango seleccionado.</p> : (
            <div className="costs-scroll costs-history-scroll" tabIndex={0} role="region" aria-label="Tabla de historial de compras">
              <table className="costs-table costs-purchases-table">
                <thead><tr><th scope="col">Fecha</th><th scope="col">Proveedor</th><th scope="col">Precio unitario</th>
                  <th scope="col">Unidad</th><th scope="col">Variación por compra</th></tr></thead>
                <tbody>{[...history.rows].reverse().map((purchase) => <tr key={purchase.id}>
                  <th scope="row">{formatDay(purchase.day)}</th><td>{purchase.supplier}</td><td>{soles(purchase.price)}</td>
                  <td>{purchase.unit}</td><td><Change {...purchase.change} /></td>
                </tr>)}</tbody>
              </table>
            </div>
          )}
        </div>
      </>}
    </section>
  )
}
