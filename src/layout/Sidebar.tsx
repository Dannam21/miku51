import { useId, useState } from 'react'
import { NavLink, useLocation, useMatch } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { canAccessAdminPath } from '../routes/adminAccess'
import { paths, routePatterns } from '../routes/paths'
import { Icon } from './Icon'
import { inventoryLinks, inventorySection, primaryLinks } from './navigation'

interface SidebarProps {
  onNavigate?: () => void
  onClose?: () => void
}

export function Sidebar({ onClose, onNavigate }: SidebarProps) {
  const { user } = useAuth()
  const inventoryId = useId()
  const location = useLocation()
  const isInventoryActive = Boolean(useMatch(routePatterns.inventory))
  const [inventoryOverride, setInventoryOverride] = useState<{
    locationKey: string
    expanded: boolean
  }>()
  const inventoryExpanded = inventoryOverride?.locationKey === location.key
    ? inventoryOverride.expanded
    : isInventoryActive

  const allowed = (path: string) => canAccessAdminPath(user?.role, path)
  const links = (items: readonly (typeof primaryLinks)[number][]) => items.filter(item => allowed(item.path)).map(({ path, label, icon }) => (
    <li key={path}>
      <NavLink className="sidebar-link" to={path} end={path === paths.home} onClick={onNavigate}>
        <Icon name={icon} />
        {label}
      </NavLink>
    </li>
  ))

  return (
    <aside className="sidebar">
      {onClose && (
        <button className="icon-button sidebar-close" type="button" onClick={onClose}
          aria-label="Cerrar menú" autoFocus>
          <Icon name="close" />
        </button>
      )}
      <div className="sidebar-brand">
        <img
          className="sidebar-logo"
          src={`${import.meta.env.BASE_URL}assets/branding/logo-miku51.png`}
          alt="Miku51"
          width={1882}
          height={836}
        />
        <p className="sidebar-edition">Business</p>
        <p>Gestión Gastronómica</p>
      </div>
      <nav aria-label="Navegación administrativa">
        <ul className="sidebar-list">
          {links(primaryLinks.slice(0, 3))}
          {allowed(inventorySection.path) && <li>
            <button
              className="sidebar-link inventory-toggle"
              type="button"
              data-active={isInventoryActive}
              aria-expanded={inventoryExpanded}
              aria-controls={inventoryId}
              onClick={() => setInventoryOverride({
                locationKey: location.key,
                expanded: !inventoryExpanded,
              })}
            >
              <Icon name="inventory" />
              <span>{inventorySection.label}</span>
              <Icon name="chevron" />
            </button>
            <div
              id={inventoryId}
              className="sidebar-submenu"
              data-expanded={inventoryExpanded}
              inert={!inventoryExpanded}
            >
              <div className="sidebar-submenu-clip">
                <ul>
                  {[{ ...inventorySection, label: 'Resumen de inventario' }, ...inventoryLinks].filter(item => allowed(item.path)).map(({ path, label }) => (
                    <li key={path}>
                      <NavLink className="sidebar-link" to={path} end onClick={onNavigate}>
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>}
          {links(primaryLinks.slice(3))}
        </ul>
      </nav>
      <div className="sidebar-illustration">
        <img
          src={`${import.meta.env.BASE_URL}assets/illustrations/andean-sidebar.png`}
          alt=""
          width={1536}
          height={1024}
        />
      </div>
    </aside>
  )
}
