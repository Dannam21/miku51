import { useId, useRef } from 'react'
import { formatDate, initials, roleLabels, statusLabels, type Member, type MemberAction } from './types'

type OpenMember = (action: MemberAction, member: Member, trigger: HTMLButtonElement) => void
const rolePaths = {
  Admin: 'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5z M8 12l3 3 5-6',
  Waiter: 'M4 3v6a3 3 0 0 0 6 0V3 M7 3v18 M19 3c-4 4-5 9-1 10h1 M19 3v18',
  Kitchen: 'M6 13a5 5 0 0 1 0-10 6 6 0 0 1 11 0 5 5 0 0 1 1 10v8H6z M6 17h12',
}
function Actions({ actorId, member, onOpen }: { actorId: string; member: Member; onOpen: OpenMember }) {
  const id = useId()
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const self = member.id === actorId
  function choose(action: MemberAction) {
    menu.current?.hidePopover()
    onOpen(action, member, trigger.current!)
  }
  return <>
    <button className="team-more" ref={trigger} type="button" popoverTarget={id}
      aria-haspopup="menu" aria-label={'Opciones de ' + member.name}
      onClick={() => {
        const box = trigger.current!.getBoundingClientRect()
        const panel = menu.current!
        panel.style.right = Math.max(8, window.innerWidth - box.right) + 'px'
        const above = window.innerHeight - box.bottom < 200 && box.top > 200
        panel.style.top = above ? 'auto' : (box.bottom + 3) + 'px'
        panel.style.bottom = above ? (window.innerHeight - box.top + 3) + 'px' : 'auto'
      }}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
    </button>
    <div id={id} ref={menu} popover="auto" className="team-options" role="menu" aria-label={'Opciones de ' + member.name}
      onToggle={e => { if (e.newState === 'open') menu.current?.querySelector('button')?.focus() }}
      onKeyDown={e => {
        const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
        const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          buttons[(i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus()
        } else if (e.key === 'Tab') {
          menu.current?.hidePopover()
          trigger.current?.focus()
        }
      }}>
      <button role="menuitem" onClick={() => choose('details')}>Ver detalles</button>
      <button role="menuitem" onClick={() => choose('edit')}>Editar miembro</button>
      <button role="menuitem" disabled={self} onClick={() => choose('role')}>Cambiar rol</button>
      <button role="menuitem" disabled={self} onClick={() => choose('status')}>{member.status === 'Active' ? 'Desactivar' : 'Activar'}</button>
    </div>
  </>
}
export function TeamTable({ actorId, members, onOpen }: { actorId: string; members: Member[]; onOpen: OpenMember }) {
  return <div className="team-table-wrap" role="region" aria-label="Directorio de personal" tabIndex={0}>
    <table className="team-table"><thead><tr>{['Miembro', 'Rol', 'Contacto', 'Ingreso', 'Estado', 'Opciones'].map(label =>
      <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{members.map(m => <tr key={m.id}>
        <th scope="row"><div className="team-person"><span className={'team-avatar ' + m.role} aria-hidden="true">{initials(m.name)}</span>
          <span>{m.name} {m.id === actorId && <small className="team-self">Tú</small>}</span></div></th>
        <td><span className={'team-badge ' + m.role}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d={rolePaths[m.role]}/></svg>{roleLabels[m.role]}</span></td>
        <td className="team-contact"><span>{m.email}</span><small>{m.phone}</small></td>
        <td>{formatDate(m.startDate)}</td>
        <td><span className={'team-status ' + m.status}>{statusLabels[m.status]}</span></td>
        <td><Actions actorId={actorId} member={m} onOpen={onOpen}/></td>
      </tr>)}</tbody>
    </table>
  </div>
}
