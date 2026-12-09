import { useEffect, useId, useRef, useState, type ComponentProps } from 'react'
import { Link } from 'react-router-dom'
import { LogoutDialog } from '../../components/auth/LogoutDialog'
import { Icon } from '../Icon'
import { HeaderDropdown, type DropdownProps } from './HeaderDropdown'
import type { HeaderSession } from './headerSession'

type AccountAction = 'profile' | 'settings' | 'logout'
const options: { action: AccountAction; icon: ComponentProps<typeof Icon>['name']; label: string }[] = [
  { action: 'profile', icon: 'profile', label: 'Mi perfil' },
  { action: 'settings', icon: 'settings', label: 'Configuración' },
  { action: 'logout', icon: 'logout', label: 'Cerrar sesión' },
]

export function UserMenu({ session, ...dropdown }: DropdownProps & { session: HeaderSession }) {
  const { user, profilePath, settingsPath } = session
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('es')

  useEffect(() => {
    if (profileOpen) dialog.current?.showModal()
  }, [profileOpen])

  function choose(action: AccountAction, closeAndFocus: () => void) {
    closeAndFocus()
    if (action === 'logout') setLogoutOpen(true)
    if (action === 'profile') setProfileOpen(true)
  }

  return <>
    <HeaderDropdown name="user" label={`Menú de usuario · ${user.name}, ${user.role}`} {...dropdown}
      trigger={<>
        <span className="admin-profile-icon" aria-hidden="true">{initials}</span>
        <span className="admin-profile-label"><strong>{user.name}</strong><span>{user.role}</span></span>
        <span className="header-chevron"><Icon name="chevron" /></span>
      </>}>
      {closeAndFocus => <>
        <div className="header-panel-heading header-user-heading">
          <span className="admin-profile-icon" aria-hidden="true">{initials}</span>
          <div><h2>{user.name}</h2><p>{user.role}</p></div>
        </div>
        <ul className="header-menu-list">
          {options.filter(item => item.action !== 'settings' || settingsPath).map(({ action, label, icon }) => {
            const path = action === 'profile' ? profilePath : action === 'settings' ? settingsPath : undefined
            const content = <><Icon name={icon} />{label}</>
            return <li key={action}>
              {path ? <Link className="header-menu-item" to={path} onClick={dropdown.onClose}>{content}</Link> : (
                <button className="header-menu-item" type="button"
                  onClick={() => choose(action, closeAndFocus)}>{content}</button>
              )}
            </li>
          })}
        </ul>
      </>}
    </HeaderDropdown>
    <dialog className="header-account-dialog" ref={dialog} aria-labelledby={titleId} onClose={() => setProfileOpen(false)}>
      <h2 id={titleId}>Mi perfil</h2>
      <dl><dt>Nombre</dt><dd>{user.name}</dd><dt>Rol</dt><dd>{user.role}</dd></dl>
      <form method="dialog"><button type="submit">Cerrar</button></form>
    </dialog>
    <LogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} />
  </>
}
