import { soles } from '../../services/salesService'

type Point = { label: string; total: number }

export function SalesTrendChart({ points, hourly }: { points: Point[]; hourly: boolean }) {
  const largest = points.reduce((max, point) => Math.max(max, point.total), 0)
  const step = Math.max(100, Math.ceil(largest / 400) * 100)
  const chartWidth = 620
  const left = 112
  const plotWidth = 488
  const plotHeight = 144
  const top = 12
  const bottom = top + plotHeight
  const spacing = plotWidth / Math.max(1, points.length)
  const labelInterval = Math.max(1, Math.ceil(points.length / 6))

  return (
    <section className="sales-card sales-trend" aria-labelledby="sales-trend-title">
      <div className="sales-card-heading">
        <h2 id="sales-trend-title">Tendencia de ventas</h2>
        <p>{hourly ? 'Ingresos por hora' : 'Ingresos por día'} · Hora de Lima</p>
      </div>
      {largest === 0 ? <p className="sales-empty">Sin ventas para graficar.</p> : (
        <>
          <div className="sales-chart-scroll" tabIndex={0} role="region" aria-label="Gráfico de tendencia">
            <svg viewBox={`0 0 ${chartWidth} 188`} role="img"
              aria-label={hourly ? 'Ventas por hora en soles' : 'Ventas por día en soles'}>
              {[0, 1, 2, 3, 4].map((index) => {
                const y = bottom - index * plotHeight / 4
                return <g key={index}>
                  <line x1={left} x2={left + plotWidth} y1={y} y2={y} className="sales-gridline" />
                  <text x={left - 10} y={y + 4} textAnchor="end">{soles(step * index)}</text>
                </g>
              })}
              {points.map(({ label, total }, index) => {
                const x = left + spacing * (index + .5)
                const height = total / (step * 4) * plotHeight
                const width = Math.min(42, spacing * .72)
                return <g key={index}>
                  {total > 0 && (
                    <rect x={x - width / 2} y={bottom - height} width={width} height={height}
                      rx={Math.min(4, width / 2)} className="sales-chart-bar">
                      <title>{label} · {soles(total)}</title>
                    </rect>
                  )}
                  {index % labelInterval === 0 && <text x={x} y={bottom + 23} textAnchor="middle">{label}</text>}
                </g>
              })}
            </svg>
          </div>
          <details className="sales-chart-details">
            <summary>Ver valores del gráfico</summary>
            <ul>{points.map(({ label, total }, index) => (
              <li key={index}><span>{label}</span><strong>{soles(total)}</strong></li>
            ))}</ul>
          </details>
        </>
      )}
    </section>
  )
}
