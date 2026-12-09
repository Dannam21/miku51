import type { ReactNode } from 'react'
import '../login.css'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout">
      <div className="auth-card">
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
