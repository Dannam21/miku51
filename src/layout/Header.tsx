import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { headerNotifications } from '../mocks/headerNotifications'
import { Icon } from './Icon'
import type { HeaderPanel } from './header/HeaderDropdown'
import { NotificationBell } from './header/NotificationBell'
import { RestaurantSelector } from './header/RestaurantSelector'
import { UserMenu } from './header/UserMenu'
import { demoHeaderSession, type HeaderSession } from './header/headerSession'
import './header/header.css'

export function Header({ menuOpen, onOpenMenu, session = demoHeaderSession }: {
  menuOpen: boolean
  onOpenMenu: () => void
  session?: HeaderSession
}) {
  const { key } = useLocation()
  const [dropdown, setDropdown] = useState<{ panel: HeaderPanel; locationKey: string }>()
  const branch = session.branches.find(item => item.id === session.selectedBranchId) ?? session.branches[0]
  const openPanel = dropdown?.locationKey === key ? dropdown.panel : undefined
  if (dropdown && dropdown.locationKey !== key) setDropdown(undefined)

  useEffect(() => {
    if (!openPanel) return
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Element && event.target.closest('[data-header-dropdown]')?.getAttribute('data-header-dropdown') !== openPanel) {
        setDropdown(undefined)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openPanel])

  function controls(panel: HeaderPanel) {
    return {
      open: openPanel === panel,
      onToggle: () => setDropdown(current => current?.panel === panel ? undefined : { panel, locationKey: key }),
      onClose: () => setDropdown(current => current?.panel === panel ? undefined : current),
    }
  }

  return (
    <header className="admin-header">
      <button className="icon-button admin-menu-toggle" type="button"
        aria-label="Abrir menú" aria-haspopup="dialog" aria-controls="admin-mobile-menu"
        aria-expanded={menuOpen} onClick={() => { setDropdown(undefined); onOpenMenu() }}>
        <Icon name="menu" />
      </button>
      {branch && <RestaurantSelector {...controls('restaurant')} branch={branch} branches={session.branches}
        onSelect={id => session.selectBranch?.(id)} />}
      <div className="admin-header-decoration">
        <img
          src={`${import.meta.env.BASE_URL}assets/illustrations/andean-header.png`}
          alt=""
          width={2172}
          height={724}
        />
      </div>
      <div className="admin-account">
        <NotificationBell {...controls('notifications')} notifications={headerNotifications} />
        <UserMenu {...controls('user')} session={session} />
      </div>
    </header>
  )
}
