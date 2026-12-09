import { demoPassword, demoUsers } from '../../../mocks/auth'
import { userRoleLabels } from '../../../types/auth'

export function DemoAccess({ fillCredentials }: { fillCredentials: (email: string, password: string) => void }) {
  return (
    <details className="auth-demo">
      <summary>
        <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 1.75 3h10.5A2 2 0 0 0 19 18l-5-9V3M8 15h8" />
        </svg>
        Acceso de demostración
        <svg className="auth-icon auth-demo-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="auth-demo-content">
        <p>Selecciona un rol para completar los campos.</p>
        <ul>
          {demoUsers.filter(user => user.status === 'Active').map(user => (
            <li key={user.id}>
              <button type="button" onClick={() => fillCredentials(user.email, demoPassword)}>
                {userRoleLabels[user.role]}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}
