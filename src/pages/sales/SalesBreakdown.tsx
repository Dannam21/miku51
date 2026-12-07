import { getPaymentBreakdown, getTopDishes, soles } from '../../services/salesService'

export function SalesPayments({ payments }: { payments: ReturnType<typeof getPaymentBreakdown> }) {
  const total = payments.reduce((sum, payment) => sum + payment.total, 0)
  const segments = []
  let start = 0
  for (const [index, payment] of payments.entries()) {
    const end = start + payment.share
    segments.push(`var(--sales-payment-${index}) ${start}% ${end}%`)
    start = end
  }
  return (
    <section className="sales-card sales-payments" aria-labelledby="sales-payments-title">
      <div className="sales-card-heading"><h2 id="sales-payments-title">Métodos de pago</h2></div>
      {total === 0 ? <p className="sales-empty">Sin pagos en este periodo.</p> : (
        <div className="sales-donut" aria-hidden="true" style={{ backgroundImage: `conic-gradient(${segments.join(',')})` }}>
          <div><span>Total cobrado</span><strong>{soles(total)}</strong></div>
        </div>
      )}
      <ul className="sales-payment-list">
        {payments.map(({ method, total, share }, index) => (
          <li key={method}>
            <i aria-hidden="true" style={{ backgroundColor: `var(--sales-payment-${index})` }} />
            <span>{method}</span><strong>{soles(total)}</strong><small>{share.toFixed(1)}%</small>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function SalesTopDishes({ dishes }: { dishes: ReturnType<typeof getTopDishes> }) {
  return (
    <section className="sales-card sales-dishes" aria-labelledby="sales-dishes-title">
      <div className="sales-card-heading">
        <h2 id="sales-dishes-title">Platos más vendidos</h2><p>Top 5 por unidades vendidas</p>
      </div>
      {dishes.length === 0 ? <p className="sales-empty">Sin platos vendidos en este periodo.</p> : (
        <ol className="sales-dish-list">
          {dishes.map(({ name, quantity, revenue }) => (
            <li key={name}>
              <div><strong>{name}</strong><strong>{soles(revenue)}</strong></div>
              <div className="sales-dish-track" aria-hidden="true">
                <span style={{ width: `${quantity / dishes[0].quantity * 100}%` }} />
              </div>
              <small>{quantity} {quantity === 1 ? 'unidad' : 'unidades'}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
