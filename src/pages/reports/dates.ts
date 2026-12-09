const limaCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit',
})

export const limaDate = (date = new Date()) => limaCalendar.format(date)
export const displayDate = (iso: string) => iso.split('-').reverse().join('/')
export function shiftDate(iso: string, offset: number) {
  const date = new Date(iso + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

export const periods = { today: 'Hoy', yesterday: 'Ayer', week: 'Últimos 7 días',
  month: 'Últimos 30 días', current: 'Este mes', custom: 'Personalizado' }
export type Period = keyof typeof periods
export type Range = { start: string; end: string }
export type Filter = Range & { period: Period }

export function resolveRange(filter: Filter, today: string): Range {
  switch (filter.period) {
    case 'custom': return { start: filter.start, end: filter.end }
    case 'today': return { start: today, end: today }
    case 'yesterday': return { start: shiftDate(today, -1), end: shiftDate(today, -1) }
    case 'week': return { start: shiftDate(today, -6), end: today }
    case 'month': return { start: shiftDate(today, -29), end: today }
    case 'current': return { start: today.slice(0, 8) + '01', end: today }
  }
}
export function compareDates(left: string, right: string) {
  // Native date inputs can represent years longer than four digits.
  return Number(left.replaceAll('-', '')) - Number(right.replaceAll('-', ''))
}

export const inRange = (date: string, range: Range) =>
  compareDates(range.start, date) <= 0 && compareDates(date, range.end) <= 0
