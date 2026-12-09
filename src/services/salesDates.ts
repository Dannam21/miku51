export const limaTimeZone = 'America/Lima'
const dayMs = 86_400_000
const limaCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: limaTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
})

export type SalesPeriod = 'today' | 'week' | 'month' | 'custom'
export type SalesRange = { start: number; end: number }

export function dateInput(day: number) {
  return new Date(day * dayMs).toISOString().slice(0, 10)
}

export function parseSalesDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const day = Date.parse(value) / dayMs
  return Number.isInteger(day) && dateInput(day) === value ? day : null
}

export function limaDay(date: Date) {
  const parts = limaCalendar.formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value
  return Date.parse(`${part('year')}-${part('month')}-${part('day')}`) / dayMs
}

export function presetRange(period: Exclude<SalesPeriod, 'custom'>, today: number): SalesRange {
  const monthStart = Date.parse(`${dateInput(today).slice(0, 7)}-01`) / dayMs
  return { start: period === 'month' ? monthStart : today - (period === 'week' ? 6 : 0), end: today }
}

export function previousRange({ start, end }: SalesRange): SalesRange {
  return { start: start - (end - start + 1), end: start - 1 }
}
