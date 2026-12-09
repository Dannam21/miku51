import type { AuthReturnRoute } from '../../utils/authRedirect'

export interface AuthPreviewRoute extends AuthReturnRoute {
  label: string
  description: string
}

const preview = '/dev/auth-preview'

export const authPreviewRoutes = [
  { path: preview, module: 'home', label: 'Inicio de pruebas', description: 'Disponible para Administrador, Mesero y Cocina.' },
  { path: `${preview}/ventas`, module: 'sales', label: 'Ventas', description: 'Acceso de prueba para Administrador y Mesero.' },
  { path: `${preview}/carta`, module: 'menu', action: 'read', label: 'Consulta de carta', description: 'Consulta disponible para los tres roles.' },
  { path: `${preview}/administracion`, module: 'team', action: 'edit', label: 'Administración', description: 'Sección de prueba exclusiva para Administrador.' },
] as const satisfies readonly AuthPreviewRoute[]
