import type { SaleOrder } from '../../mocks/sales'
import { limaTimeZone } from '../../services/salesDates'
import { paginateOrders, soles } from '../../services/salesService'

const pageSize = 7
const orderDate = new Intl.DateTimeFormat('es-PE', {
  timeZone: limaTimeZone, dateStyle: 'short', timeStyle: 'short', hour12: false,
})

export function SalesOrdersTable({ orders, page, onPage }: {
  orders: SaleOrder[]
  page: number
  onPage: (page: number) => void
}) {
  const result = paginateOrders(orders, page, pageSize)
  return (
    <section className="sales-card sales-orders" aria-labelledby="sales-orders-title">
      <div className="sales-card-heading">
        <h2 id="sales-orders-title">Historial de pedidos</h2>
        <p>{orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'} en el periodo</p>
      </div>
      {orders.length === 0 ? <p className="sales-empty">Sin pedidos en este periodo.</p> : (
        <>
          <div className="sales-table-scroll" tabIndex={0} role="region" aria-label="Tabla de pedidos">
            <table>
              <thead><tr>
                <th scope="col">Fecha y hora</th><th scope="col">Mesa</th><th scope="col">Platos</th>
                <th scope="col">Total</th><th scope="col">Método de pago</th>
              </tr></thead>
              <tbody>
                {result.items.map(({ id, date, mesa, items, total, payment }) => (
                  <tr key={id}>
                    <td><time dateTime={date}>{orderDate.format(new Date(date))}</time></td>
                    <td>{String(mesa).padStart(2, '0')}</td>
                    <td>{items.map(({ name, quantity }) => `${quantity} × ${name}`).join(', ')}</td>
                    <td><strong>{soles(total)}</strong></td>
                    <td><span className="sales-payment-tag" data-method={payment}>{payment}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sales-pagination">
            <p aria-live="polite">{result.offset + 1}–{result.offset + result.items.length} de {orders.length}</p>
            <nav aria-label="Paginación de pedidos">
              <button type="button" disabled={result.page === 1} onClick={() => onPage(result.page - 1)}>Anterior</button>
              <span aria-live="polite">{result.page} / {result.pageCount}</span>
              <button type="button" disabled={result.page === result.pageCount} onClick={() => onPage(result.page + 1)}>Siguiente</button>
            </nav>
          </div>
        </>
      )}
    </section>
  )
}
