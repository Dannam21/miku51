import { useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { demoRestaurant } from '../../mocks/auth'
import { createMockSales } from '../../mocks/sales'
import { dateInput, limaDay, presetRange, previousRange, type SalesPeriod, type SalesRange } from '../../services/salesDates'
import {
  filterOrders, getPaymentBreakdown, getSalesByDay, getSalesByHour, getSummary, getTopDishes,
} from '../../services/salesService'
import { SalesPayments, SalesTopDishes } from './SalesBreakdown'
import { SalesDateFilter } from './SalesDateFilter'
import { SalesKpis } from './SalesKpis'
import { SalesOrdersTable } from './SalesOrdersTable'
import { SalesTrendChart } from './SalesTrendChart'
import './sales.css'

const rangeDate = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
})

export default function SalesPage() {
  const { restaurant } = useAuth()
  const [today] = useState(() => limaDay(new Date()))
  const [source] = useState(() => restaurant?.id === demoRestaurant.id ? createMockSales(today) : [])
  const [period, setPeriod] = useState<SalesPeriod>('today')
  const [range, setRange] = useState(() => presetRange('today', today))
  const [page, setPage] = useState(1)
  const hourly = period === 'today'

  const data = useMemo(() => {
    const orders = filterOrders(source, range)
    return {
      orders,
      current: getSummary(orders),
      previous: getSummary(filterOrders(source, previousRange(range))),
      points: !orders.length ? [] : hourly ? getSalesByHour(orders) : getSalesByDay(orders, range),
      payments: getPaymentBreakdown(orders),
      dishes: getTopDishes(orders),
    }
  }, [range, source, hourly])

  function changeRange(nextPeriod: SalesPeriod, nextRange: SalesRange) {
    setPeriod(nextPeriod)
    setRange(nextRange)
    setPage(1)
  }

  const dateLabel = (day: number) => rangeDate.format(new Date(dateInput(day)))
  return (
    <div className="sales-page">
      <div className="sales-page-heading">
        <div>
          <h1>Ventas</h1>
          <p>Monitorea el rendimiento de tu restaurante.</p>
        </div>
        <SalesDateFilter period={period} range={range}
          onPreset={(next) => changeRange(next, presetRange(next, today))}
          onCustom={(next) => changeRange('custom', next)} />
      </div>
      <p className="sales-active-range" aria-live="polite">
        {dateLabel(range.start)}{range.start !== range.end && ` – ${dateLabel(range.end)}`}
      </p>
      {data.orders.length === 0 && (
        <p className="sales-empty-notice" role="status">
          No se encontraron ventas en este periodo. Selecciona otro rango de fechas.
        </p>
      )}
      <SalesKpis current={data.current} previous={data.previous} />
      <div className="sales-insights">
        <SalesTrendChart points={data.points} hourly={hourly} />
        <SalesPayments payments={data.payments} />
      </div>
      <div className="sales-records">
        <SalesTopDishes dishes={data.dishes} />
        <SalesOrdersTable orders={data.orders} page={page} onPage={setPage} />
      </div>
    </div>
  )
}
