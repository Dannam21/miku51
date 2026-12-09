import { useState } from 'react'

interface VerificationCodeInputProps {
  code: string
  error?: string
  disabled: boolean
  onChange: (code: string) => void
  onBlur: () => void
}

export function VerificationCodeInput({ code, error, disabled, onChange, onBlur }: VerificationCodeInputProps) {
  const [position, setPosition] = useState(0)
  const digitsOnly = (value: string) => value.replace(/\D/g, '').slice(0, 6)

  return (
    <div className="recovery-code-field">
      <label className="sr-only" htmlFor="recovery-code">Código de verificación de 6 dígitos</label>
      <div className="recovery-code-control">
        <input id="recovery-code" type="text" inputMode="numeric" autoComplete="one-time-code" required
          value={code} disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={error ? 'recovery-code-error' : undefined}
          onChange={event => {
            const next = digitsOnly(event.target.value)
            setPosition(Math.min(event.target.selectionStart ?? next.length, next.length))
            onChange(next)
          }}
          onSelect={event => setPosition(event.currentTarget.selectionStart ?? code.length)}
          onPaste={event => {
            event.preventDefault()
            const next = digitsOnly(event.clipboardData.getData('text'))
            setPosition(next.length)
            onChange(next)
          }}
          onBlur={onBlur} />
        <div className="recovery-code-slots" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} className={index === Math.min(position, 5) ? 'recovery-code-active' : undefined}>{code[index]}</span>
          ))}
        </div>
      </div>
      {error && <p id="recovery-code-error" className="auth-field-error" role="alert">{error}</p>}
    </div>
  )
}
