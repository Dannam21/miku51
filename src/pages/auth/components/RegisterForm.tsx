import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { AuthContextValue, RegistrationResult } from '../../../types/auth'
import { RegistrationError } from '../../../services/authService'
import { RegistrationStorageError } from '../../../utils/registrationStorage'
import { type RegistrationErrors, type RegistrationField } from '../../../utils/registrationValidation'
import { AdminDetailsFields } from './AdminDetailsFields'
import { RegisterIcon } from './RegisterIcon'
import { RestaurantDetailsFields } from './RestaurantDetailsFields'

interface RegisterFormProps {
  register: AuthContextValue['register']
  onRegistered: (result: RegistrationResult) => void
}

export function RegisterForm({ register, onRegistered }: RegisterFormProps) {
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inFlight = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const focusError = useRef(false)

  useEffect(() => {
    if (!focusError.current) return
    focusError.current = false
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .auth-error')?.focus()
  }, [errors, error])

  function clearError(field: RegistrationField) {
    setErrors(current => ({
      ...current,
      [field]: undefined,
      ...(field === 'password' && { confirmPassword: undefined }),
      ...(field === 'restaurantType' && { customType: undefined }),
    }))
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const field = (name: RegistrationField) => String(data.get(name) ?? '')
    inFlight.current = true
    setSubmitting(true)
    setErrors({})
    setError('')

    try {
      const result = await register({
        adminName: field('adminName'), email: field('email'), phone: field('phone'),
        password: field('password'), confirmPassword: field('confirmPassword'),
        restaurantName: field('restaurantName'), restaurantType: field('restaurantType'),
        customType: field('customType'), address: field('address'), ruc: field('ruc'),
      })
      onRegistered(result)
    } catch (issue) {
      focusError.current = true
      if (issue instanceof RegistrationError) {
        setErrors(issue.fields)
      } else {
        setError(issue instanceof RegistrationStorageError ? issue.message : 'No pudimos crear tu cuenta. Vuelve a intentarlo.')
      }
    } finally {
      inFlight.current = false
      setSubmitting(false)
    }
  }

  return (
    <form className="register-form" ref={formRef} noValidate onSubmit={submit}>
      <AdminDetailsFields errors={errors} clearError={clearError} />
      <RestaurantDetailsFields errors={errors} clearError={clearError} />
      {error && <p className="auth-error" role="alert" tabIndex={-1}>{error}</p>}
      <button className="auth-primary" type="submit" disabled={submitting} aria-busy={submitting}>
        {submitting ? <span className="auth-spinner" aria-hidden="true" /> : <RegisterIcon name="addPerson" />}
        {submitting ? 'Creando cuenta…' : 'Registrarme'}
      </button>
      <span className="sr-only" role="status">{submitting ? 'Creando cuenta…' : ''}</span>
    </form>
  )
}
