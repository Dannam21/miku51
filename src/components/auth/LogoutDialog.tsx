import { startTransition, useId, useLayoutEffect, useRef, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import './logout-dialog.css'

interface LogoutDialogProps {
  open: boolean
  onClose: () => void
  returnFocusRef?: RefObject<HTMLElement | null>
}

export function LogoutDialog({ open, onClose, returnFocusRef }: LogoutDialogProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const confirmed = useRef(false)
  const titleId = useId()
  const descriptionId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog || dialog.open) return
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    confirmed.current = false
    dialog.showModal()
    cancelRef.current?.focus()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [open])

  function dismiss() {
    if (!dialogRef.current?.open || confirmed.current) return
    dialogRef.current.close()
    onClose()
    const trigger = returnFocusRef?.current ?? previousFocus.current
    if (trigger?.isConnected) trigger.focus()
  }

  function loopFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (!first || !last) return
    const boundary = event.shiftKey ? first : last
    if (document.activeElement === boundary) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  }

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dialogRef.current?.open || confirmed.current) return
    confirmed.current = true
    onClose()
    dialogRef.current.close()
    // Commit the route change and the cleared context together. The old guard must
    // not treat an explicit logout as a fresh request to return to the private route.
    startTransition(() => {
      logout()
      navigate('/login', { replace: true, state: { signedOut: true } })
    })
  }

  return (
    <dialog ref={dialogRef} className="logout-dialog" aria-modal="true" aria-labelledby={titleId}
      aria-describedby={descriptionId} onCancel={event => { event.preventDefault(); dismiss() }} onKeyDown={loopFocus}>
      <button className="logout-dialog-close" type="button" aria-label="Cerrar confirmación" onClick={dismiss}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <span className="logout-dialog-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m2-8h9m-4-4 4 4-4 4" />
        </svg>
      </span>
      <h2 id={titleId}>¿Deseas cerrar sesión?</h2>
      <p id={descriptionId}>Podrás volver a ingresar utilizando tus credenciales.</p>
      <form className="logout-dialog-actions" onSubmit={confirm}>
        <button ref={cancelRef} className="logout-dialog-cancel" type="button" onClick={dismiss}>Cancelar</button>
        <button className="auth-primary" type="submit">Cerrar sesión</button>
      </form>
    </dialog>
  )
}
