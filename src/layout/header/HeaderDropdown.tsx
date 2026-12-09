import { useEffect, useId, type ReactNode } from 'react'

export type HeaderPanel = 'restaurant' | 'notifications' | 'user'
export type DropdownProps = { open: boolean; onToggle: () => void; onClose: () => void }

export function HeaderDropdown({ name, open, onToggle, onClose, label, trigger, children }: DropdownProps & {
  name: HeaderPanel
  label: string
  trigger: ReactNode
  children: (closeAndFocus: () => void) => ReactNode
}) {
  const panelId = useId()
  const triggerId = `${panelId}-trigger`

  useEffect(() => {
    if (!open) return
    function onEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
      document.getElementById(triggerId)?.focus()
    }
    document.addEventListener('keydown', onEscape)
    return () => document.removeEventListener('keydown', onEscape)
  }, [open, onClose, triggerId])

  function closeAndFocus() {
    onClose()
    document.getElementById(triggerId)?.focus()
  }

  return (
    <div className={`header-dropdown header-dropdown--${name}`} data-header-dropdown={name}
      onBlur={event => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose()
      }}>
      <button className="header-trigger" id={triggerId} type="button" aria-label={label}
        aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        {trigger}
      </button>
      <section id={panelId} className="header-panel" aria-label={label} hidden={!open}>
        {open && children(closeAndFocus)}
      </section>
    </div>
  )
}
