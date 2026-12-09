import { Icon } from './Icon'

export function Header({ menuOpen, onOpenMenu }: {
  menuOpen: boolean
  onOpenMenu: () => void
}) {
  return (
    <header className="admin-header">
      <button className="icon-button admin-menu-toggle" type="button"
        aria-label="Abrir menú" aria-haspopup="dialog" aria-controls="admin-mobile-menu"
        aria-expanded={menuOpen} onClick={onOpenMenu}>
        <Icon name="menu" />
      </button>
      <div className="admin-restaurant">
        <img
          className="admin-mascot"
          src={`${import.meta.env.BASE_URL}assets/agents/miku-principal.png`}
          alt=""
          width={1105}
          height={1423}
        />
        <div className="admin-restaurant-name">
          <strong>Restaurante Miku51</strong>
          <p>Gestión Gastronómica</p>
        </div>
      </div>
      <div className="admin-header-decoration">
        <img
          src={`${import.meta.env.BASE_URL}assets/illustrations/andean-header.png`}
          alt=""
          width={2172}
          height={724}
        />
      </div>
      <div className="admin-account">
        <span className="admin-notifications" aria-hidden="true">
          <Icon name="bell" />
        </span>
        <div className="admin-profile">
          <span className="admin-profile-icon"><Icon name="profile" /></span>
          <div className="admin-profile-label">
            <strong>Administrador</strong>
            <p>Mi perfil</p>
          </div>
        </div>
      </div>
    </header>
  )
}
