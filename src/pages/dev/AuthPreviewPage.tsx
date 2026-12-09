import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LogoutDialog } from '../../components/auth/LogoutDialog'
import { RoleGuard } from '../../components/auth/RoleGuard'
import { hasPermission } from '../../config/permissions'
import { useAuth } from '../../hooks/useAuth'
import { userRoleLabels } from '../../types/auth'
import { AuthLayout } from '../auth/components/AuthLayout'
import { authPreviewRoutes, type AuthPreviewRoute } from './authPreviewRoutes'
import './auth-preview.css'

function PreviewContent({ route }: { route: AuthPreviewRoute }) {
  const { session } = useAuth()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const logoutTrigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [route.path])

  if (!session) return null
  const { user, restaurant, branch } = session

  return (
    <AuthLayout wide>
      <section className="auth-preview" aria-labelledby="auth-preview-title">
        <h1 className="auth-title auth-welcome" id="auth-preview-title" ref={heading} tabIndex={-1}>Prueba de acceso</h1>
        <p className="auth-subtitle">Entorno de desarrollo de MIKU51</p>
        <dl className="auth-preview-session">
          <div><dt>Usuario</dt><dd>{user.name}</dd></div>
          <div><dt>Rol</dt><dd>{userRoleLabels[user.role]}</dd></div>
          <div><dt>Restaurante</dt><dd>{restaurant.name}</dd></div>
          <div><dt>Sucursal</dt><dd>{branch?.label ?? 'Sin sucursal asignada'}</dd></div>
        </dl>
        <section className="auth-preview-current" aria-labelledby="auth-preview-current">
          <div>
            <h2 id="auth-preview-current">{route.label}</h2>
            <p>{route.description}</p>
          </div>
          <span className="auth-preview-status">Sesión activa</span>
        </section>
        <nav className="auth-preview-links" aria-label="Accesos de prueba">
          {authPreviewRoutes.map((item: AuthPreviewRoute) => {
            const allowed = hasPermission(user.role, item.module, item.action)
            return (
              <NavLink key={item.path} to={item.path} end>
                <span>{item.label}</span>
                <small>{allowed ? 'Con acceso' : 'Restringido'}</small>
              </NavLink>
            )
          })}
        </nav>
        <button ref={logoutTrigger} className="auth-primary" type="button" aria-haspopup="dialog" onClick={() => setLogoutOpen(true)}>Cerrar sesión</button>
        <LogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} returnFocusRef={logoutTrigger} />
      </section>
    </AuthLayout>
  )
}

export default function AuthPreviewPage({ route }: { route: AuthPreviewRoute }) {
  return (
    <RoleGuard permission={route} home={authPreviewRoutes[0]}>
      <PreviewContent route={route} />
    </RoleGuard>
  )
}
