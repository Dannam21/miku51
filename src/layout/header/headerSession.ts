import type { RestaurantBranch, User } from '../../types/auth'

export type HeaderSession = {
  user: Pick<User, 'name'> & { role: string }
  branches: readonly RestaurantBranch[]
  selectedBranchId: string
  selectBranch?: (id: string) => void
  profilePath?: string
  settingsPath?: string
}
