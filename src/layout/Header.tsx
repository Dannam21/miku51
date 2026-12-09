import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { hasPermission, type PermissionModule } from '../config/permissions'
import { useAuth } from '../hooks/useAuth'
import { demoAdminId, demoRestaurant } from '../mocks/auth'
import { headerNotifications, type NotificationCategory } from '../mocks/headerNotifications'
import { canAccessAdminPath } from '../routes/adminAccess'
import { paths } from '../routes/paths'
import { userRoleLabels, type AuthSession } from '../types/auth'
import { Icon } from './Icon'
import type { HeaderPanel } from './header/HeaderDropdown'
import { NotificationBell } from './header/NotificationBell'
import { RestaurantSelector } from './header/RestaurantSelector'
import { UserMenu } from './header/UserMenu'
import type { HeaderSession } from './header/headerSession'
import './header/header.css'

type HeaderProps = { menuOpen: boolean; onOpenMenu: () => void }

const notificationModules: Record<NotificationCategory, PermissionModule> = {
  'low-stock': 'inventory', 'out-of-stock': 'inventory', purchase: 'inventory',
  profitability: 'costs', waste: 'inventory', team: 'team',
}
const readKey = 'miku51.header.notifications.read.v1'

export function Header(props: HeaderProps) {
  const { session } = useAuth()
  if (!session) return null
  return <SessionHeader key={`${session.restaurant.id}:${session.user.id}`} auth={session} {...props} />
}

function SessionHeader({ menuOpen, onOpenMenu, auth }: HeaderProps & { auth: AuthSession }) {
  const { user, restaurant } = auth
  const [selectedBranchId, setSelectedBranchId] = useState(auth.branch?.id ?? restaurant.mainBranchId)
  const session: HeaderSession = {
    user: { name: user.name, role: userRoleLabels[user.role] },
    branches: restaurant.branches,
    selectedBranchId,
    selectBranch: id => setSelectedBranchId(id),
    settingsPath: canAccessAdminPath(user.role, paths.settings) ? paths.settings : undefined,
  }
  const demo = restaurant.id === demoRestaurant.id
  const notifications = demo ? headerNotifications.filter(item => hasPermission(user.role, notificationModules[item.category], 'read')) : []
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
      {branch && <RestaurantSelector {...controls('restaurant')} restaurantName={restaurant.name} branch={branch} branches={session.branches}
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
        <NotificationBell {...controls('notifications')} notifications={notifications}
          storageKey={`${readKey}:${restaurant.id}:${user.id}`} legacyStorageKey={demo && user.id === demoAdminId ? readKey : undefined} />
        <UserMenu {...controls('user')} session={session} />
      </div>
    </header>
  )
}
