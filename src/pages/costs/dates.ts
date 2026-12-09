import type { DayRange, Period } from './types'

export const dayMs = 86_400_000
const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit',
})
const dateLabel = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric',
})
const chartLabel = new Intl.DateTimeFormat('es-PE', { timeZone: 'UTC', day: '2-digit', month: 'short' })

export const inputDate = (day: number) => new Date(day * dayMs).toISOString().slice(0, 10)
export const formatDay = (day: number) => dateLabel.format(day * dayMs)
export const formatChartDay = (day: number) => chartLabel.format(day * dayMs)

export function parseDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const day = Date.parse(value) / dayMs
  return Number.isInteger(day) && inputDate(day) === value ? day : null
}

export function limaToday(now: Date) {
  const parts = calendar.formatToParts(now)
  const get = (type: string) => parts.find((part) => part.type === type)?.value
  return Date.parse(`${get('year')}-${get('month')}-${get('day')}`) / dayMs
}

export function monthStart(day: number) {
  return Date.parse(`${inputDate(day).slice(0, 7)}-01`) / dayMs
}

export function periodRange(period: Exclude<Period, 'custom'>, today: number): DayRange {
  if (period === '7' || period === '30') return { start: today - Number(period) + 1, end: today }
  const start = new Date(today * dayMs)
  const day = start.getUTCDate()
  start.setUTCDate(1)
  start.setUTCMonth(start.getUTCMonth() - (period === '3m' ? 3 : 6))
  const last = new Date(start)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  start.setUTCDate(Math.min(day, last.getUTCDate()))
  return { start: start.getTime() / dayMs, end: today }
}
