import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../layout/Icon'
import { percentLabel, quantityLabel, soles, statusLabels, type DishProfitability, type MarginStatus } from './costsService'

const searchKey = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function DishDetail({ dish, dismiss }: { dish: DishProfitability; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return (
    <dialog className="costs-dialog" ref={dialog} aria-labelledby="costs-dialog-title" onClose={dismiss}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <div className="costs-dialog-body">
        <div className="costs-section-head">
          <div><h2 id="costs-dialog-title">{dish.name}</h2><p>Desglose de la receta · {dish.category}</p></div>
          <button type="button" className="costs-close" aria-label="Cerrar detalle"
            onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        <dl className="costs-detail-metrics">
          <div><dt>Precio de venta</dt><dd>{soles(dish.salePrice)}</dd></div>
          <div><dt>Costo de preparación</dt><dd>{soles(dish.cost)}</dd></div>
          <div><dt>Ganancia bruta</dt><dd>{soles(dish.profit)}</dd></div>
          <div><dt>Margen bruto</dt><dd>{percentLabel(dish.margin)}</dd></div>
        </dl>
        {dish.cost === null && <p className="costs-empty">Faltan precios para calcular el costo completo de esta receta.</p>}
        <div className="costs-scroll" tabIndex={0} role="region" aria-label="Ingredientes de la receta">
          <table className="costs-table costs-recipe-table">
            <thead><tr><th scope="col">Ingrediente</th><th scope="col">Cantidad</th>
              <th scope="col">Precio unitario</th><th scope="col">Costo en receta</th></tr></thead>
            <tbody>{dish.lines.map((line, index) => <tr key={index}>
              <th scope="row">{line.name}</th><td>{quantityLabel(line.quantity)} {line.unit}</td>
              <td>{line.price === null ? 'Sin precio' : `${soles(line.price)} / ${line.priceUnit}`}</td>
              <td>{soles(line.cost)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </dialog>
  )
}

export function Profitability({ dishes }: { dishes: DishProfitability[] }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<MarginStatus | ''>('')
  const [order, setOrder] = useState('asc')
  const [selected, setSelected] = useState<DishProfitability | null>(null)
  const categories = [...new Set(dishes.map((dish) => dish.category))]
  const visible = dishes.filter((dish) =>
    searchKey(dish.name).includes(searchKey(search.trim())) &&
    (!category || category === dish.category) && (!status || status === dish.status),
  ).sort((a, b) => {
    if (a.margin === null) return b.margin === null ? a.name.localeCompare(b.name, 'es') : 1
    if (b.margin === null) return -1
    return (a.margin - b.margin) * (order === 'asc' ? 1 : -1)
  })
  return (
    <section className="costs-card" aria-labelledby="cost-profitability">
      <div className="costs-section-head">
        <div><h2 id="cost-profitability">Rentabilidad por plato</h2><p>Costos actuales según la última compra registrada.</p></div>
        <span className="costs-count" aria-live="polite">{visible.length} de {dishes.length} platos</span>
      </div>
      <div className="costs-filters">
        <label>Buscar plato<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre del plato" /></label>
        <label>Categoría<select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Todas</option>{categories.map((item) => <option key={item}>{item}</option>)}
        </select></label>
        <label>Rentabilidad<select value={status} onChange={(event) => setStatus(event.target.value as MarginStatus | '')}>
          <option value="">Todos los estados</option>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>Ordenar por margen<select value={order} onChange={(event) => setOrder(event.target.value)}>
          <option value="asc">De menor a mayor</option><option value="desc">De mayor a menor</option>
        </select></label>
      </div>
      {!visible.length ? <p className="costs-empty" role="status">No hay platos que coincidan con los filtros.</p> : (
        <div className="costs-scroll" tabIndex={0} role="region" aria-label="Tabla de rentabilidad">
          <table className="costs-table costs-profit-table">
            <thead><tr><th scope="col">Plato</th><th scope="col">Precio de venta</th><th scope="col">Preparación</th>
              <th scope="col">Ganancia bruta</th><th scope="col" aria-sort={order === 'asc' ? 'ascending' : 'descending'}>Margen</th>
              <th scope="col">Estado</th><th scope="col">Detalle</th></tr></thead>
            <tbody>{visible.map((dish) => <tr key={dish.id} data-status={dish.status}>
              <th scope="row"><strong>{dish.name}</strong><small>{dish.category}</small></th>
              <td>{soles(dish.salePrice)}</td><td>{soles(dish.cost)}</td><td>{soles(dish.profit)}</td>
              <td><strong>{percentLabel(dish.margin)}</strong></td>
              <td><span className="costs-status" data-status={dish.status}>{statusLabels[dish.status]}</span></td>
              <td><button className="costs-text-button" type="button" aria-label={`Ver detalle de ${dish.name}`}
                onClick={() => setSelected(dish)}>Ver receta</button></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
      {selected && <DishDetail dish={selected} dismiss={() => setSelected(null)} />}
    </section>
  )
}
