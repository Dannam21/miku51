import { useEffect, useId, useRef, useState, type ComponentProps } from 'react'
import { Link } from 'react-router-dom'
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
  const { user, profilePath, settingsPath, logout } = session
  const [detail, setDetail] = useState<AccountAction | 'logout-error'>()
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('es')

  useEffect(() => {
    if (detail) dialog.current?.showModal()
  }, [detail])

  async function choose(action: AccountAction, closeAndFocus: () => void) {
    closeAndFocus()
    if (action !== 'logout' || !logout) {
      setDetail(action)
      return
    }
    setBusy(true)
    try {
      await logout()
    } catch {
      dropdown.onClose()
      setDetail('logout-error')
    } finally {
      setBusy(false)
    }
  }

  const title = detail === 'logout-error' ? 'No se pudo cerrar la sesión' : options.find(item => item.action === detail)?.label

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
          {options.map(({ action, label, icon }) => {
            const path = action === 'profile' ? profilePath : action === 'settings' ? settingsPath : undefined
            const content = <><Icon name={icon} />{label}</>
            return <li key={action}>
              {path ? <Link className="header-menu-item" to={path} onClick={dropdown.onClose}>{content}</Link> : (
                <button className="header-menu-item" type="button" disabled={action === 'logout' && busy}
                  onClick={() => void choose(action, closeAndFocus)}>{content}</button>
              )}
            </li>
          })}
        </ul>
      </>}
    </HeaderDropdown>
    <dialog className="header-account-dialog" ref={dialog} aria-labelledby={titleId} onClose={() => setDetail(undefined)}>
      <h2 id={titleId}>{title}</h2>
      {detail === 'profile' && <dl><dt>Nombre</dt><dd>{user.name}</dd><dt>Rol</dt><dd>{user.role}</dd></dl>}
      {detail === 'settings' && <p>La configuración del restaurante estará disponible en una próxima entrega.</p>}
      {detail === 'logout' && <p>Cierre de sesión simulado. Puedes seguir usando el panel de demostración.</p>}
      {detail === 'logout-error' && <p>Intenta cerrar la sesión de nuevo.</p>}
      <form method="dialog"><button type="submit">Cerrar</button></form>
    </dialog>
  </>
}
