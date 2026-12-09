import { AuthLayout } from '../../pages/auth/components/AuthLayout'
import './auth-gates.css'

export function AuthLoading() {
  return (
    <AuthLayout>
      <p className="auth-subtitle auth-loading" role="status" aria-busy="true">
        <span className="auth-spinner" aria-hidden="true" />
        Verificando tu sesión…
      </p>
    </AuthLayout>
  )
}
