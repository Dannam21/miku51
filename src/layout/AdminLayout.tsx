import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import './admin-layout.css'

export function AdminLayout() {
  const drawer = useRef<HTMLDialogElement>(null)
  const content = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    drawer.current?.close()
    content.current?.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)')
    function closeOnDesktop() {
      if (desktop.matches) drawer.current?.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  function closeMenu() {
    drawer.current?.close()
  }

  function openMenu() {
    drawer.current?.showModal()
    setMenuOpen(true)
  }

  return (
    <div className="admin-layout">
      <div className="admin-desktop-sidebar"><Sidebar /></div>
      <dialog
        id="admin-mobile-menu"
        ref={drawer}
        className="admin-mobile-menu"
        aria-label="Menú administrativo"
        onClose={() => setMenuOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu()
        }}
      >
        <Sidebar onClose={closeMenu} onNavigate={closeMenu} />
      </dialog>
      <div className="admin-workspace">
        <Header menuOpen={menuOpen} onOpenMenu={openMenu} />
        <main className="admin-content" ref={content} tabIndex={0}>
          <Outlet />
        </main>
        <img
          className="admin-corner-decoration"
          src={`${import.meta.env.BASE_URL}assets/illustrations/andean-header.png`}
          alt=""
          width={2172}
          height={724}
        />
      </div>
    </div>
  )
}
