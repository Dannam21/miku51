import { useState } from 'react'
import { formatted, type Cell, type Column, type Metric, type Report } from './types'

export function Metrics({ metrics }: { metrics: Metric[] }) {
  return <dl className="report-metrics">{metrics.map(m =>
    <div key={m.label}><dt>{m.label}</dt><dd className={m.format}>{formatted(m.value, m.format)}</dd></div>,
  )}</dl>
}

function Value({ value, column }: { value: Cell; column: Column }) {
  if (column.format === 'status') {
    const tone = value === 'Disponible' || value === 'Saludable' ? 'good'
      : value === 'Stock bajo' || value === 'Atención' ? 'warn' : 'danger'
    return <span className={'report-status ' + tone}>{value}</span>
  }
  return <>{formatted(value, column.format)}</>
}

export function ReportPreview({ report, purchaseLines }: { report: Report; purchaseLines: boolean }) {
  const [page, setPage] = useState(0)
  const size = 8
  const pages = Math.ceil(report.rows.length / size)
  if (!report.rows.length) return <p className="report-empty" role="status">No hay registros para el periodo seleccionado.</p>
  return <>
    <Metrics metrics={report.metrics} />
    <div className="report-preview-heading"><h3>Vista previa</h3><span>{report.rows.length} {purchaseLines
      ? report.rows.length === 1 ? 'línea de compra' : 'líneas de compra'
      : report.rows.length === 1 ? 'registro' : 'registros'}</span></div>
    <div className="report-scroll" role="region" aria-label="Tabla de resultados" tabIndex={0}>
      <table aria-label="Vista previa del reporte">
        <thead><tr>{report.columns.map(c => <th scope="col" key={c.label} className={c.format}>{c.label}</th>)}</tr></thead>
        <tbody>{report.rows.slice(page * size, (page + 1) * size).map((row, index) =>
          <tr key={index}>{row.map((cell, j) =>
            <td key={report.columns[j].label} className={report.columns[j].format}><Value value={cell} column={report.columns[j]} /></td>,
          )}</tr>,
        )}</tbody>
        <tfoot><tr>{report.totals.map((value, j) => <td key={report.columns[j].label} className={report.columns[j].format}>
          {formatted(value, report.columns[j].format)}</td>)}</tr></tfoot>
      </table>
    </div>
    {pages > 1 && <nav className="report-pager" aria-label="Paginación de resultados">
      <button disabled={!page} onClick={() => setPage(page - 1)}>Anterior</button>
      <span aria-live="polite">Página {page + 1} de {pages}</span>
      <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Siguiente</button>
    </nav>}
    {!!report.details?.length && <details className="report-detail"><summary>Métodos de pago y platos vendidos</summary>
      <dl>{report.details.map(d => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>
    </details>}
  </>
}
