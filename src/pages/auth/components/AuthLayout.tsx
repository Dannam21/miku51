import type { ReactNode } from 'react'
import '../login.css'

export function AuthLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className={wide ? 'auth-layout auth-layout-wide' : 'auth-layout'}>
      <div className={wide ? 'auth-card auth-card-wide' : 'auth-card'}>
        <div className="auth-card-frame" aria-hidden="true" />
        <img
          className="auth-logo"
          src={`${import.meta.env.BASE_URL}assets/branding/logo-miku51.png`}
          alt="Miku51"
          width="1882"
          height="836"
        />
        {children}
      </div>
    </main>
  )
}
