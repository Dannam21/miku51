export type RestaurantBranch = { id: string; name: string; location: string; label: string }
export type HeaderUser = { name: string; role: string }

export type HeaderSession = {
  user: HeaderUser
  branches: readonly RestaurantBranch[]
  selectedBranchId: string
  selectBranch?: (id: string) => void
  profilePath?: string
  settingsPath?: string
  logout?: () => void | Promise<void>
}

// Issue #2: pass a session mapped from useAuth to Header once the provider is available.
// Issue #3 supplies logout. Connect profile and settings paths when Issue #7 mounts real pages.
export const demoHeaderSession: HeaderSession = {
  user: { name: 'Lucía Valverde', role: 'Administradora' },
  branches: [{ id: 'main', name: 'Restaurante Miku51', location: 'Lima, Perú', label: 'Sede principal' }],
  selectedBranchId: 'main',
}
