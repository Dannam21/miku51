import { minimumPasswordLength } from '../../../utils/registrationValidation'
import { PasswordInput } from './PasswordInput'
import { RegisterField, type RegisterFieldsProps } from './RegisterField'
import { RegisterIcon } from './RegisterIcon'

export function AdminDetailsFields({ errors, clearError }: RegisterFieldsProps) {
  return (
    <section className="register-section" aria-labelledby="admin-details-title">
      <h2 className="register-section-title" id="admin-details-title"><RegisterIcon name="person" />Datos del administrador</h2>
      <div className="register-fields">
        <RegisterField name="adminName" label="Nombre completo" icon="person" placeholder="Ej. Ana Torres"
          autoComplete="name" required error={errors.adminName} onInput={() => clearError('adminName')} />
        <RegisterField name="email" label="Correo electrónico" icon="mail" type="email" placeholder="correo@ejemplo.com"
          autoComplete="email" autoCapitalize="none" spellCheck={false} required error={errors.email} onInput={() => clearError('email')} />
        <div className="register-phone">
          <RegisterField name="phone" label="Teléfono" icon="phone" type="tel" placeholder="Ej. 987 654 321"
            autoComplete="tel" required error={errors.phone} onInput={() => clearError('phone')} />
        </div>
        <PasswordInput id="register-password" autoComplete="new-password" minLength={minimumPasswordLength}
          hint={`Al menos ${minimumPasswordLength} caracteres.`} error={errors.password} onInput={() => clearError('password')} />
        <PasswordInput id="register-confirmPassword" name="confirmPassword" label="Confirmar contraseña"
          visibilityLabel="confirmación de contraseña" autoComplete="new-password"
          error={errors.confirmPassword} onInput={() => clearError('confirmPassword')} />
      </div>
    </section>
  )
}
