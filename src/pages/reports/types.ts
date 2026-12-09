export const reportTypes = {
  ventas: { name: 'Ventas', icon: 'sales', description: 'Ingresos y pedidos' },
  inventario: { name: 'Estado de inventario', icon: 'inventory', description: 'Existencias y alertas' },
  compras: { name: 'Compras', icon: 'book', description: 'Insumos y proveedores' },
  mermas: { name: 'Mermas', icon: 'tag', description: 'Pérdidas de insumos' },
  rentabilidad: { name: 'Rentabilidad de carta', icon: 'chart', description: 'Costos y márgenes' },
} as const
export type ReportType = keyof typeof reportTypes
export type Cell = number | string | null
export type Format = 'money' | 'percent' | 'number' | 'text' | 'status' | 'loss'
export type Column = { label: string; format: Format }
export type Metric = Column & { value: Cell }
export type Report = { columns: Column[]; rows: Cell[][]; metrics: Metric[]; totals: Cell[];
  details?: { label: string; value: string }[] }
const amount = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export function formatted(value: Cell, format: Format) {
  if (value === null) return 'Sin datos'
  if (typeof value !== 'number') return value
  if (format === 'money' || format === 'loss') return 'S/ ' + amount.format(value)
  if (format === 'percent') return amount.format(value) + '%'
  return String(value)
}
