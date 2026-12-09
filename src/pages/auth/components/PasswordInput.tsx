import { useState } from 'react'

interface PasswordInputProps {
  id?: string
  name?: string
  label?: string
  visibilityLabel?: string
  autoComplete?: 'current-password' | 'new-password'
  hint?: string
  minLength?: number
  error?: string
  onInput: () => void
}

export function PasswordInput({
  id = 'login-password', name = 'password', label = 'Contraseña', visibilityLabel = 'contraseña', autoComplete = 'current-password',
  hint, minLength, error, onInput,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')

  return (
    <div className="auth-field">
      <label htmlFor={id}>
        <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
        </svg>
        {label}
      </label>
      <div className="auth-password">
        <input id={id} name={name} type={visible ? 'text' : 'password'}
          autoComplete={autoComplete} minLength={minLength} required onInput={onInput}
          aria-invalid={Boolean(error)} aria-describedby={describedBy || undefined} />
        <button type="button"
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${visibilityLabel}`}
          aria-controls={id} onClick={() => setVisible(current => !current)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {visible ? <path d="m3 3 18 18M10 10a3 3 0 0 0 4 4m-5.5-8A10.5 10.5 0 0 1 12 5c6 0 10 7 10 7a16 16 0 0 1-3 3.5M6 6.5A17 17 0 0 0 2 12s4 7 10 7a9 9 0 0 0 4-1" /> : <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z" />}
          </svg>
        </button>
      </div>
      {hint && <p className="auth-field-hint" id={hintId}>{hint}</p>}
      {error && <p className="auth-field-error" id={errorId} role="alert">{error}</p>}
    </div>
  )
}
