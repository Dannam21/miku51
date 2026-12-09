import type { ComponentPropsWithoutRef } from 'react'
import type { RegistrationErrors, RegistrationField } from '../../../utils/registrationValidation'
import { RegisterIcon, type RegisterIconName } from './RegisterIcon'

export interface RegisterFieldsProps {
  errors: RegistrationErrors
  clearError: (field: RegistrationField) => void
}

type RegisterFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'name'> & {
  name: RegistrationField
  label: string
  icon: RegisterIconName
  error?: string
}

export function RegisterField({ name, label, icon, error, ...input }: RegisterFieldProps) {
  const id = `register-${name}`
  return (
    <div className="auth-field">
      <label htmlFor={id}><RegisterIcon name={icon} />{label}</label>
      <input {...input} id={id} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p className="auth-field-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  )
}
