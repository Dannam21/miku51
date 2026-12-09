import { useRef, useState, type ComponentProps } from 'react'
import type { HeaderNotification, NotificationCategory } from '../../mocks/headerNotifications'
import { Icon } from '../Icon'
import { HeaderDropdown, type DropdownProps } from './HeaderDropdown'

const categories: Record<NotificationCategory, { label: string; icon: ComponentProps<typeof Icon>['name'] }> = {
  'low-stock': { label: 'Stock bajo', icon: 'warning' },
  'out-of-stock': { label: 'Agotado', icon: 'inventory' },
  purchase: { label: 'Compras', icon: 'purchase' },
  profitability: { label: 'Rentabilidad', icon: 'chart' },
  waste: { label: 'Mermas', icon: 'waste' },
  team: { label: 'Equipo', icon: 'team' },
}
const dateFormat = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima',
})

function storedReadIds(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function NotificationBell({ notifications, storageKey, legacyStorageKey, ...dropdown }: DropdownProps & {
  notifications: readonly HeaderNotification[]
  storageKey: string
  legacyStorageKey?: string
}) {
  const [readIds, setReadIds] = useState(() => new Set([
    ...storedReadIds(storageKey),
    ...(legacyStorageKey ? storedReadIds(legacyStorageKey) : []),
  ]))
  const [unreadOnly, setUnreadOnly] = useState(false)
  const allFilter = useRef<HTMLButtonElement>(null)
  const unreadFilter = useRef<HTMLButtonElement>(null)
  const unread = notifications.filter(item => !item.initiallyRead && !readIds.has(item.id))
  const visible = unreadOnly ? unread : notifications
  const countLabel = `${unread.length} sin leer`

  function markRead(ids: string[]) {
    const next = new Set([...storedReadIds(storageKey), ...readIds, ...ids])
    setReadIds(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]))
    } catch {
      // Reading state remains available in this tab when storage is disabled.
    }
    (unreadOnly ? unreadFilter : allFilter).current?.focus()
  }

  return (
    <HeaderDropdown name="notifications" label={`Notificaciones · ${countLabel}`} {...dropdown}
      trigger={<>
        <Icon name="bell" />
        {unread.length > 0 && <span className="header-unread-badge" aria-hidden="true">{unread.length > 99 ? '99+' : unread.length}</span>}
      </>}>
      {() => <>
        <div className="header-panel-heading header-notification-heading">
          <h2>Notificaciones</h2><span role="status">{countLabel}</span>
        </div>
        <div className="header-notification-tools">
          <div className="header-filters" role="group" aria-label="Filtrar notificaciones">
            <button ref={allFilter} type="button" aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>Todas</button>
            <button ref={unreadFilter} type="button" aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>Sin leer</button>
          </div>
          <button className="header-mark-all" type="button" disabled={!unread.length}
            onClick={() => markRead(unread.map(item => item.id))}>Marcar todas como leídas</button>
        </div>
        {visible.length ? (
          <ul className="header-notification-list">
            {visible.map(item => {
              const read = item.initiallyRead || readIds.has(item.id)
              const category = categories[item.category]
              return <li key={item.id} data-unread={!read}>
                <span className={`header-item-icon header-category--${item.category}`}><Icon name={category.icon} /></span>
                <div className="header-notification-copy">
                  <span className="header-notification-meta">{category.label}<time dateTime={item.date}>{dateFormat.format(new Date(item.date))}</time></span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {read ? <span className="header-read-label"><Icon name="check" />Leída</span> : (
                    <button className="header-mark-read" type="button" aria-label={`Marcar como leída: ${item.title}`} onClick={() => markRead([item.id])}>Marcar como leída</button>
                  )}
                </div>
              </li>
            })}
          </ul>
        ) : <p className="header-empty">{unreadOnly ? 'Estás al día. No hay notificaciones sin leer.' : 'Aún no tienes notificaciones.'}</p>}
      </>}
    </HeaderDropdown>
  )
}
