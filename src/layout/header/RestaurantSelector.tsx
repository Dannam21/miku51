import { Icon } from '../Icon'
import { HeaderDropdown, type DropdownProps } from './HeaderDropdown'
import type { RestaurantBranch } from '../../types/auth'

export function RestaurantSelector({ restaurantName, branch, branches, onSelect, ...dropdown }: DropdownProps & {
  restaurantName: string
  branch: RestaurantBranch
  branches: readonly RestaurantBranch[]
  onSelect: (id: string) => void
}) {
  return (
    <HeaderDropdown name="restaurant" label={`Sucursales · ${restaurantName}, ${branch.label}`} {...dropdown}
      trigger={<>
        <img className="admin-mascot" src={`${import.meta.env.BASE_URL}assets/agents/miku-principal.png`}
          alt="" width={1105} height={1423} />
        <span className="admin-restaurant-name">
          <strong>{restaurantName}</strong>
          <span className="header-location"><Icon name="location" />{branch.label}</span>
        </span>
        <span className="header-chevron"><Icon name="chevron" /></span>
      </>}>
      {closeAndFocus => <>
        <div className="header-panel-heading"><h2>Sucursales</h2></div>
        <ul className="header-menu-list">
          {branches.map(item => (
            <li key={item.id}>
              <button type="button" className="header-menu-item" aria-current={item.id === branch.id ? 'true' : undefined}
                onClick={() => { onSelect(item.id); closeAndFocus() }}>
                <span className="header-item-icon"><Icon name="location" /></span>
                <span className="header-branch-copy"><strong>{item.label}</strong><span>{item.location}</span></span>
                {item.id === branch.id && <span className="header-current"><Icon name="check" /><span className="sr-only">Sede actual</span></span>}
              </button>
            </li>
          ))}
        </ul>
      </>}
    </HeaderDropdown>
  )
}
