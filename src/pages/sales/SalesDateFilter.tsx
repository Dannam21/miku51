import { useState } from 'react'
import { dateInput, parseSalesDay, type SalesPeriod, type SalesRange } from '../../services/salesDates'

const options = [
  ['today', 'Hoy'], ['week', 'Últimos 7 días'], ['month', 'Este mes'], ['custom', 'Personalizado'],
] as const

export function SalesDateFilter({ period, range, onPreset, onCustom }: {
  period: SalesPeriod
  range: SalesRange
  onPreset: (period: Exclude<SalesPeriod, 'custom'>) => void
  onCustom: (range: SalesRange) => void
}) {
  const [editing, setEditing] = useState(false)
  const [start, setStart] = useState(dateInput(range.start))
  const [end, setEnd] = useState(dateInput(range.end))
  const [error, setError] = useState('')

  function select(option: SalesPeriod) {
    setError('')
    setEditing(option === 'custom')
    if (option === 'custom') {
      setStart(dateInput(range.start))
      setEnd(dateInput(range.end))
    } else {
      onPreset(option)
    }
  }

  return (
    <div className="sales-filter">
      <div className="sales-periods" role="group" aria-label="Rango de fechas">
        {options.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={editing ? value === 'custom' : period === value}
            onClick={() => select(value)}>
            {label}
          </button>
        ))}
      </div>
      {editing && (
        <form className="sales-custom-range" noValidate onSubmit={(event) => {
          event.preventDefault()
          const startDay = parseSalesDay(start)
          const endDay = parseSalesDay(end)
          if (startDay === null || endDay === null || startDay > endDay) {
            setError('Selecciona fechas válidas. La fecha inicial debe ser anterior o igual a la final.')
            return
          }
          setError('')
          onCustom({ start: startDay, end: endDay })
        }}>
          <label>Fecha inicial<input type="date" value={start} aria-invalid={Boolean(error)}
            aria-describedby={error ? 'sales-date-error' : undefined} onChange={(event) => setStart(event.target.value)} /></label>
          <label>Fecha final<input type="date" value={end} aria-invalid={Boolean(error)}
            aria-describedby={error ? 'sales-date-error' : undefined} onChange={(event) => setEnd(event.target.value)} /></label>
          <button className="sales-apply" type="submit">Aplicar</button>
          {error && <p id="sales-date-error" role="alert">{error}</p>}
        </form>
      )}
    </div>
  )
}
