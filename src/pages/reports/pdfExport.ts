import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import type { Range } from './dates'
import { formatted, reportTypes, type Cell, type Report, type ReportType } from './types'

const burgundy = '#790D15'
const cream = '#F7F0E4'
const gold = '#D9A34C'
const ink = '#35251E'
const muted = '#67574F'
const margin = 15
const limaTime = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima', day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

async function loadLogo() {
  const logo = new Image()
  logo.src = import.meta.env.BASE_URL + 'assets/branding/logo-miku51.png'
  await logo.decode()
  // Embed a print-sized copy of the official logo with its original proportions.
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = Math.round(canvas.width * logo.naturalHeight / logo.naturalWidth)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo preparar el logotipo.')
  context.drawImage(logo, 0, 0, canvas.width, canvas.height)
  return canvas
}

function drawMetrics(doc: jsPDF, report: Report, width: number, top: number) {
  const gap = 3
  const cardWidth = (width - gap * (report.metrics.length - 1)) / report.metrics.length
  doc.setFont('helvetica', 'normal').setFontSize(9)
  const labels = report.metrics.map(m => doc.splitTextToSize(m.label, cardWidth - 8) as string[])
  const labelHeight = Math.max(...labels.map(lines => lines.length)) * 4
  doc.setFont('helvetica', 'bold').setFontSize(14)
  const values = report.metrics.map(m => doc.splitTextToSize(formatted(m.value, m.format), cardWidth - 8) as string[])
  const height = 11 + labelHeight + Math.max(...values.map(lines => lines.length)) * 6
  report.metrics.forEach((_, i) => {
    const x = margin + i * (cardWidth + gap)
    doc.setFillColor(cream).roundedRect(x, top, cardWidth, height, 1.5, 1.5, 'F')
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(muted)
    doc.text(labels[i], x + 4, top + 6)
    doc.setFont('helvetica', 'bold').setFontSize(14).setTextColor(burgundy)
    doc.text(values[i], x + 4, top + 9 + labelHeight)
  })
  return top + height
}

export async function downloadReportPdf(report: Report, type: ReportType, range: Range, cutoff: string, caption: string, restaurantName: string) {
  if (!report.rows.length) return
  const logo = await loadLogo()
  const doc = new jsPDF({ orientation: report.columns.length > 5 ? 'landscape' : 'portrait', format: 'a4', compress: true })
  const title = reportTypes[type].name
  doc.setProperties({ title: 'MIKU51 Business · ' + title, author: restaurantName, subject: caption })
  doc.setLanguage('es-PE')
  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()
  const right = width - margin
  doc.addImage(logo, 'PNG', right - 34, 12, 34, 34 * logo.height / logo.width)
  doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(burgundy)
  doc.text('MIKU51 Business', margin, 16)
  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(muted)
  doc.text(restaurantName, margin, 22)
  doc.setFont('helvetica', 'bold').setFontSize(24).setTextColor(ink)
  doc.text(title, margin, 37)
  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(muted)
  doc.text(caption, margin, 45)
  doc.text('Generado el ' + limaTime.format(new Date()) + ' (Lima)', right, 45, { align: 'right' })
  const endOfMetrics = drawMetrics(doc, report, width - 2 * margin, 52)
  const formatRow = (row: Cell[]) => row.map((cell, i) => formatted(cell, report.columns[i].format))
  autoTable(doc, {
    startY: endOfMetrics + 6,
    margin: { left: margin, right: margin, top: 19, bottom: 17 },
    head: [report.columns.map(c => c.label)], body: report.rows.map(formatRow), foot: [formatRow(report.totals)],
    showHead: 'everyPage', showFoot: 'lastPage', rowPageBreak: 'avoid',
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.4, textColor: ink, overflow: 'linebreak', valign: 'middle' },
    headStyles: { fillColor: burgundy, textColor: '#FFFFFF', fontStyle: 'bold' },
    alternateRowStyles: { fillColor: '#FAF7F2' },
    footStyles: { fillColor: cream, textColor: burgundy, fontStyle: 'bold' },
    didParseCell: ({ cell, column }) => {
      if (['money', 'loss', 'percent', 'number'].includes(report.columns[column.index].format)) cell.styles.halign = 'right'
    },
  })
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(muted)
    if (page > 1) {
      doc.text(title, margin, 12)
      doc.text(caption, right, 12, { align: 'right' })
    }
    const lineY = height - 13
    doc.setDrawColor(gold).setLineWidth(0.35).line(margin, lineY, right, lineY)
    // Small woven diamonds echo the Andean textile in the admin layout.
    for (const offset of [-4, 0, 4]) {
      const x = width / 2 + offset
      doc.setFillColor(offset === 0 ? burgundy : gold)
      doc.lines([[1.5, 1.5], [-1.5, 1.5], [-1.5, -1.5], [1.5, -1.5]], x, lineY - 1.5, [1, 1], 'F', true)
    }
    doc.text('MIKU51 Business · ' + title, margin, height - 7)
    doc.text('Página ' + page + ' de ' + pages, right, height - 7, { align: 'right' })
  }
  const period = type === 'inventario' || type === 'rentabilidad' ? cutoff : range.start + '-a-' + range.end
  await doc.save('miku51-reporte-' + type + '-' + period + '.pdf', { returnPromise: true })
}
