import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Icon } from '../../layout/Icon'
import { demoRestaurant } from '../../mocks/auth'
import { compareDates, displayDate, limaDate, periods, resolveRange, shiftDate, type Filter, type Period } from './dates'
import { createReportsMock } from './reportsMock'
import { buildReport, dailySummary } from './reportsService'
import { formatted, reportTypes, type Report, type ReportType } from './types'
import { ReportPreview } from './ReportPreview'
import { downloadReport } from './csvExport'
import './reports.css'

const types = Object.keys(reportTypes) as ReportType[]
const dailyIcons = ['sales', 'book', 'tag', 'inventory'] as const

function ReportDateFilter({ filter, onChange, error }: { filter: Filter; onChange: (f: Filter) => void; error: string }) {
  return <div className="report-filter">
    <label>Periodo<select value={filter.period} onChange={e => onChange({ ...filter, period: e.target.value as Period })}>
      {Object.entries(periods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select></label>
    {filter.period === 'custom' && (['start', 'end'] as const).map(key =>
      <label key={key}>{key === 'start' ? 'Desde' : 'Hasta'}<input type="date" value={filter[key]} required
        aria-invalid={!!error} aria-describedby={error ? 'range-error' : undefined}
        onChange={e => onChange({ ...filter, [key]: e.target.value })} /></label>,
    )}
    {error && <p id="range-error" role="alert">{error}</p>}
  </div>
}

export function ReportsPage() {
  const { restaurant } = useAuth()
  const [today, setToday] = useState(() => limaDate())
  useEffect(() => {
    // Lima uses UTC-05 year-round. Refresh a mounted dashboard at local midnight.
    const next = Date.parse(shiftDate(today, 1) + 'T00:00:00-05:00')
    const timer = window.setTimeout(() => setToday(limaDate()), Math.max(1, next - Date.now()))
    return () => window.clearTimeout(timer)
  }, [today])
  const demo = restaurant?.id === demoRestaurant.id
  const data = useMemo(() => demo ? createReportsMock(today)
    : { today, ingredients: [], dishes: [], purchases: [], waste: [], orders: [] }, [demo, today])
  const summary = useMemo(() => dailySummary(data), [data])
  const [type, setType] = useState<ReportType>('ventas')
  const [filters, setFilters] = useState<Partial<Record<ReportType, Filter>>>({})
  const snapshot = type === 'inventario' || type === 'rentabilidad'
  const filter = filters[type] ?? { period: snapshot ? 'today' : 'week', start: shiftDate(today, -6), end: today }
  const range = resolveRange(filter, today)
  const error = !range.start || !range.end ? 'Selecciona ambas fechas.' : compareDates(range.start, range.end) > 0
    ? 'La fecha inicial debe ser anterior o igual a la fecha final.' : ''
  const { start, end } = range
  const report = useMemo(() => buildReport(type, data, { start, end }), [type, data, start, end])
  const caption = snapshot ? 'Corte al ' + displayDate(today) : start === end ? displayDate(start) : displayDate(start) + ' – ' + displayDate(end)
  const exportingPdf = useRef(false)
  const [pdfState, setPdfState] = useState<'idle' | 'generating' | { failedReport: Report }>('idle')

  async function exportPdf() {
    if (!restaurant || exportingPdf.current || error || !report.rows.length) return
    exportingPdf.current = true
    setPdfState('generating')
    try {
      const { downloadReportPdf } = await import('./pdfExport')
      await downloadReportPdf(report, type, range, today, caption, restaurant.name)
      setPdfState('idle')
    } catch {
      setPdfState({ failedReport: report })
    } finally {
      exportingPdf.current = false
    }
  }
  return <div className="reports-page">
    <header className="report-intro"><h1>Reportes</h1><p>Analiza, consulta y descarga los resultados de tu restaurante.</p></header>
    <section className="report-daily" aria-labelledby="daily-title">
      <div className="report-section-head"><h2 id="daily-title">Resumen de hoy</h2><time dateTime={today}>{displayDate(today)}</time></div>
      <dl>{summary.map((m, index) => <div key={m.label}>
        <span className={'report-symbol tone-' + index}><Icon name={dailyIcons[index]} /></span>
        <dt>{m.label}</dt><dd>{formatted(m.value, m.format)}</dd></div>)}</dl>
    </section>
    <section aria-labelledby="types-title"><h2 id="types-title">Tipos de reporte</h2>
      <div className="report-types">{types.map(key => {
        const item = reportTypes[key]
        return <button key={key} type="button" aria-pressed={key === type} onClick={() => setType(key)}>
          <span className="report-type-icon"><Icon name={item.icon}/></span>
          <strong>{item.name}</strong><small>{item.description}</small>
        </button>
      })}</div>
    </section>
    <section className="report-sheet" aria-labelledby="report-title">
      <div className="report-toolbar">
        <div><h2 id="report-title">{reportTypes[type].name}</h2>{!error && <p>{caption}</p>}</div>
        <div className="report-actions">
          <button className="csv" disabled={!!error || !report.rows.length} onClick={() => downloadReport(report, type, range, today)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>
            Exportar CSV</button>
          <button type="button" disabled={!!error || !report.rows.length || pdfState === 'generating'}
            aria-busy={pdfState === 'generating'} onClick={event => { if (event.detail < 2) void exportPdf() }}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/>
            </svg>
            {pdfState === 'generating' ? 'Generando PDF…' : 'Exportar PDF'}
          </button>
        </div>
        {typeof pdfState === 'object' && pdfState.failedReport === report && <p role="alert">No se pudo generar el PDF. Vuelve a pulsar Exportar PDF para reintentar.</p>}
      </div>
      <ReportDateFilter filter={filter} error={error} onChange={f => setFilters(prev => ({ ...prev, [type]: f }))}/>
      {snapshot && <p className="report-note">Solo hay un corte actual del {displayDate(today)}. El periodo debe incluir esa fecha para consultar {type === 'inventario' ? 'las existencias registradas' : 'los precios y las recetas vigentes'}.</p>}
      {!error && <ReportPreview key={[type, start, end].join('/')} report={report} purchaseLines={type === 'compras'}/>}
    </section>
  </div>
}
