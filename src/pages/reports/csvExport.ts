import type { Cell, Report, ReportType } from './types'
import type { Range } from './dates'

function csvCell(value: Cell) {
  if (value === null) return ''
  if (typeof value === 'number') return String(value)
  const safe = /^[\t\r\n]|^\s*[=+@-]/u.test(value) ? "'" + value : value
  return /[",\r\n]/.test(safe) ? '"' + safe.replaceAll('"', '""') + '"' : safe
}

export function reportCsv(report: Report) {
  return '\uFEFF' + [report.columns.map(c => c.label), ...report.rows]
    .map(row => row.map(csvCell).join(',')).join('\r\n')
}

export function downloadReport(report: Report, type: ReportType, range: Range, today: string) {
  if (!report.rows.length) return
  const period = type === 'inventario' || type === 'rentabilidad' ? today : range.start + '-a-' + range.end
  const url = URL.createObjectURL(new Blob([reportCsv(report)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'miku51-' + type + '-' + period + '.csv'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
