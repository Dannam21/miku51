export const userRoleLabels = { Admin: 'Administrador', Waiter: 'Mesero', Kitchen: 'Cocina' } as const
export type UserRole = keyof typeof userRoleLabels
export type UserStatus = 'Active' | 'Inactive'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
  status: UserStatus
  restaurantId: string
  branchId?: string
}

export interface RestaurantBranch {
  id: string
  name: string
  location: string
  label: string
}

export interface Restaurant {
  id: string
  name: string
  location: string
  mainBranchId: string
  branches: readonly RestaurantBranch[]
}

export interface AuthSession {
  user: User
  restaurant: Restaurant
  branch: RestaurantBranch | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthContextValue {
  user: User | null
  restaurant: Restaurant | null
  session: AuthSession | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<AuthSession>
  logout: () => void
}
