import { Icon } from '../../layout/Icon'
import { getSummary, percentageChange, soles } from '../../services/salesService'

export function SalesKpis({ current, previous }: {
  current: ReturnType<typeof getSummary>
  previous: ReturnType<typeof getSummary>
}) {
  const metrics = [
    { key: 'total', label: 'Ventas totales', icon: 'sales', value: soles(current.total) },
    { key: 'count', label: 'Pedidos', icon: 'book', value: String(current.count) },
    { key: 'average', label: 'Ticket promedio', icon: 'tag', value: soles(current.average) },
  ] as const

  return (
    <section className="sales-kpis" aria-label="Indicadores de ventas">
      {metrics.map(({ key, label, icon, value }) => {
        const change = percentageChange(current[key], previous[key])
        return (
          <article className="sales-card sales-kpi" key={key}>
            <div className="sales-kpi-heading">
              <h2>{label}</h2>
              <span className="sales-kpi-icon"><Icon name={icon} /></span>
            </div>
            <strong className="sales-kpi-value">{value}</strong>
            <p className="sales-comparison">
              {change === null ? 'Sin base de comparación' : (
                <>
                  <span data-direction={Math.sign(change)}>
                    {change > 0 ? '+' : ''}{change.toFixed(1)}%
                  </span>
                  {' '}vs. periodo anterior
                </>
              )}
            </p>
          </article>
        )
      })}
    </section>
  )
}
