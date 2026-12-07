import { useState } from 'react'
import { formatChartDay, formatDay } from './dates'
import { signedPercent, signedSoles, soles, type HistoryRow } from './costsService'

export function PriceChart({ rows }: { rows: HistoryRow[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  if (!rows.length) return <p className="costs-empty">No se registraron compras en este periodo.</p>
  const first = rows[0].day
  const last = rows.at(-1)!.day
  const minimum = Math.min(...rows.map((row) => row.price))
  const maximum = Math.max(...rows.map((row) => row.price))
  const padding = Math.max(1, (maximum - minimum) * .15, maximum * .02)
  const lower = Math.max(0, minimum - padding)
  const upper = maximum + padding
  const left = 96
  const right = 678
  const top = 12
  const bottom = 184
  const points = rows.map((row) => ({
    ...row,
    x: first === last ? (left + right) / 2 : left + (row.day - first) / (last - first) * (right - left),
    y: bottom - (row.price - lower) / (upper - lower) * (bottom - top),
  }))
  const line = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const labels = [points[0]]
  for (const point of points.slice(1, -1)) {
    if (point.x - labels.at(-1)!.x >= 115 && right - point.x >= 90) labels.push(point)
  }
  if (first !== last) labels.push(points.at(-1)!)
  const focused = points.find((point) => point.id === selected)

  return (
    <div className="costs-chart" aria-label="Evolución de precios">
      <div className="costs-chart-readout" aria-live="polite">
        {focused ? <><strong>{formatDay(focused.day)} · {soles(focused.price)} / {focused.unit}</strong>
          <span>{focused.change.amount === null ? 'Sin compra anterior' :
            `${signedSoles(focused.change.amount)} (${signedPercent(focused.change.percent)}) frente a la compra anterior`}</span></>
          : <span>Selecciona un punto para consultar la compra.</span>}
      </div>
      <div className="costs-scroll costs-chart-scroll" tabIndex={0} role="region" aria-label="Gráfico desplazable de precios">
        <svg viewBox="0 0 700 219" role="group" aria-label="Precio unitario en soles y fecha de cada compra">
          {[0, 1, 2, 3, 4].map((tick) => {
            const y = bottom - tick * (bottom - top) / 4
            return <g key={tick}>
              <line className="costs-gridline" x1={left} x2={right} y1={y} y2={y} />
              <text x={left - 10} y={y + 4} textAnchor="end">{soles(lower + (upper - lower) * tick / 4)}</text>
            </g>
          })}
          {points.length > 1 && <>
            <polygon className="costs-chart-area" points={`${points[0].x},${bottom} ${line} ${points.at(-1)!.x},${bottom}`} />
            <polyline className="costs-chart-line" points={line} />
          </>}
          {labels.map(({ id, x, day }) => <text key={id} x={x} y={209} textAnchor="middle">{formatChartDay(day)}</text>)}
          {points.map(({ x, y, id, day, price, unit, change }) => (
            <circle className="costs-chart-point" data-selected={selected === id} key={id} cx={x} cy={y} r={5}
              tabIndex={0} role="button" aria-pressed={selected === id}
              aria-label={`${formatDay(day)}, ${soles(price)} por ${unit}, ${change.amount === null ? 'sin compra anterior' : signedSoles(change.amount)}`}
              onPointerEnter={() => setSelected(id)} onFocus={() => setSelected(id)} onClick={() => setSelected(id)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setSelected(null)
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelected(id)
                }
              }}>
              <title>{`${formatDay(day)} · ${soles(price)} / ${unit} · ${change.amount === null ? 'Sin compra anterior' : signedSoles(change.amount)}`}</title>
            </circle>
          ))}
        </svg>
      </div>
    </div>
  )
}
