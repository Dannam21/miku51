import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../../layout/Icon'
import { TeamError, teamService } from '../../services/teamService'
import { currentAdminId } from './currentAdminAdapter'
import { formatDate, initials, roleLabels, statusLabels, type Role, type TeamDialog } from './types'

export function TeamMemberModal({ dialog, onClose, onSave }: {
  dialog: TeamDialog; onClose: () => void; onSave: (message: string) => void
}) {
  const { action } = dialog
  const member = dialog.action === 'create' ? undefined : dialog.member
  const self = member?.id === currentAdminId
  const nextStatus = member?.status === 'Active' ? 'Inactive' : 'Active'
  const statusVerb = nextStatus === 'Active' ? 'Activar' : 'Desactivar'
  const title = { create: 'Agregar miembro', edit: 'Editar miembro', role: 'Cambiar rol',
    status: statusVerb + ' miembro', details: 'Detalles del miembro' }[action]
  const [error, setError] = useState<TeamError>()
  const ref = useRef<HTMLDialogElement>(null)
  const submitted = useRef(false)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (submitted.current) return
    submitted.current = true
    const form = e.currentTarget
    const data = new FormData(form)
    const profile = { name: String(data.get('name') ?? ''), email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''), role: (self ? 'Admin' : String(data.get('role') ?? '')) as Role }
    try {
      switch (dialog.action) {
        case 'create':
          teamService.create(profile)
          onSave('Miembro agregado al equipo.')
          break
        case 'edit':
          teamService.update(dialog.member.id, profile)
          onSave('Datos del miembro actualizados.')
          break
        case 'role':
          teamService.update(dialog.member.id, { role: profile.role })
          onSave('Rol actualizado.')
          break
        case 'status':
          teamService.changeStatus(dialog.member.id, nextStatus)
          onSave('Miembro ' + (nextStatus === 'Active' ? 'activado.' : 'desactivado.'))
          break
      }
    } catch (err) {
      submitted.current = false
      const issue = err instanceof TeamError ? err : new TeamError('No se pudo guardar el cambio.')
      setError(issue)
      if (issue.field) (form.elements.namedItem(issue.field) as HTMLElement | null)?.focus()
    }
  }
  const fieldProps = (key: string) => ({
    'aria-invalid': error?.field === key || undefined,
    'aria-describedby': error?.field === key ? 'team-error' : undefined,
  })
  return <dialog className="team-dialog" ref={ref} aria-labelledby="team-dialog-title"
    onCancel={e => { e.preventDefault(); onClose() }}>
    <div className="team-dialog-head"><h2 id="team-dialog-title">{title}</h2>
      <button className="team-close" type="button" onClick={onClose} aria-label="Cerrar"><Icon name="close"/></button></div>
    {action === 'details' && member ? <>
      <div className="team-detail-name"><span className={'team-avatar ' + member.role}>{initials(member.name)}</span>
        <strong>{member.name}</strong>{self && <small className="team-self">Tú</small>}</div>
      <dl className="team-details">{[['Correo electrónico', member.email], ['Teléfono', member.phone],
        ['Rol', roleLabels[member.role]], ['Estado', statusLabels[member.status]], ['Fecha de ingreso', formatDate(member.startDate)]].map(([k,v]) =>
        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <footer><button className="team-primary" onClick={onClose}>Cerrar</button></footer>
    </> : <form noValidate onSubmit={submit}>
      {(action === 'create' || action === 'edit') && <div className="team-fields">
        <label>Nombre completo<input autoFocus name="name" required defaultValue={member?.name} {...fieldProps('name')}/></label>
        <label>Correo electrónico<input type="email" name="email" required defaultValue={member?.email} {...fieldProps('email')}/></label>
        <label>Teléfono<input type="tel" name="phone" required defaultValue={member?.phone} {...fieldProps('phone')}/></label>
      </div>}
      {action === 'role' && member && <p><strong>{member.name}</strong><br/>Rol actual · {roleLabels[member.role]}</p>}
      {action !== 'status' && <label>{action === 'role' ? 'Nuevo rol' : 'Rol'}
        <select name="role" defaultValue={member?.role ?? ''} disabled={self} required {...fieldProps('role')}>
          <option value="" disabled>Selecciona un rol</option>
          {Object.entries(roleLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
        </select></label>}
      {self && <p className="team-hint">Tu perfil debe conservar el rol de administrador.</p>}
      {action === 'status' && member && <p><strong>{member.name}</strong> {nextStatus === 'Inactive'
        ? 'quedará inactivo dentro de la simulación de gestión de equipo.' : 'volverá al estado activo dentro del equipo simulado.'}</p>}
      {action === 'create' && <p className="team-hint">Usa datos ficticios para este equipo de demostración.</p>}
      {error && <p id="team-error" role="alert">{error.message}</p>}
      <footer><button type="button" onClick={onClose}>Cancelar</button>
        <button className="team-primary" type="submit">{action === 'status' ? 'Confirmar' : action === 'create' ? 'Agregar miembro' : 'Guardar cambios'}</button></footer>
    </form>}
  </dialog>
}
