import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Icon } from '../../layout/Icon'
import { createTeamService } from '../../services/teamService'
import type { User } from '../../types/auth'
import { TeamMemberModal } from './TeamMemberModal'
import { TeamTable } from './TeamTable'
import { fold, roleLabels, type Role, type TeamDialog } from './types'
import './team.css'

const roleTones = { Admin: 'wine', Waiter: 'gold', Kitchen: 'olive' } satisfies Record<Role, string>
const roles = Object.keys(roleLabels) as Role[]

export function TeamPage() {
  const { user } = useAuth()
  return user && <TeamDirectory key={`${user.restaurantId}:${user.id}`} actor={user} />
}

function TeamDirectory({ actor }: { actor: User }) {
  const [teamService] = useState(() => createTeamService(actor))
  const [members, setMembers] = useState(teamService.list)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [dialog, setDialog] = useState<TeamDialog>()
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(() => setMessage(''), 5000)
    return () => window.clearTimeout(timeout)
  }, [message])
  const opener = useRef<HTMLButtonElement | null>(null)
  const add = useRef<HTMLButtonElement>(null)
  const active = members.filter(m => m.status === 'Active').length
  const kpis = [
    { label: 'Total de miembros', value: members.length, icon: 'team', tone: 'wine' },
    { label: 'Miembros activos', value: active, icon: 'profile', tone: 'olive' },
    { label: 'Miembros inactivos', value: members.length - active, icon: 'profile', tone: 'clay' },
  ] as const
  const distribution = roles.map(role => ({ role, count: members.filter(member => member.role === role).length }))
  const query = fold(search)
  const digits = /^[+\d\s()-]+$/.test(query) ? query.replace(/\D/g, '') : ''
  const filtered = members.filter(m => (!role || m.role === role) && (!status || m.status === status) &&
    (fold(m.name).includes(query) || m.email.includes(query) || m.phone.includes(query) ||
    (!!digits && m.phone.replace(/\D/g, '').includes(digits))))
  const size = 8
  const pages = Math.ceil(filtered.length / size)
  const index = Math.max(0, Math.min(page, pages - 1))
  function clear() { setSearch(''); setRole(''); setStatus(''); setPage(0) }
  function close() {
    setDialog(undefined)
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : add.current)?.focus())
  }
  function open(next: TeamDialog, button: HTMLButtonElement) {
    opener.current = button
    setMessage('')
    setDialog(next)
  }
  return <div className="team-page">
    <div className="team-heading"><div><h1>Gestión de equipo</h1><p>Administra al personal de tu restaurante y sus accesos a MIKU51.</p></div>
      <button className="team-primary" ref={add} onClick={e => open({ action: 'create' }, e.currentTarget)}>
        <span aria-hidden="true">+</span> Agregar miembro</button></div>
    <dl className="team-kpis">{kpis.map(k => <div key={k.label} className={k.tone}>
      <dt><span className="team-symbol"><Icon name={k.icon}/></span>{k.label}</dt><dd>{k.value}</dd></div>)}
      <div className="team-role-summary">
        <dt><span className="team-symbol gold"><Icon name="chart"/></span>Distribución por roles</dt>
        <dd>
          <div className="team-role-bar" aria-hidden="true">
            {distribution.map(({ role, count }) => count > 0 && <span key={role} className={roleTones[role]} style={{ flexGrow: count }}/>)}
          </div>
          <dl className="team-role-counts">
            {distribution.map(({ role, count }) => <div key={role}>
              <dt><span aria-hidden="true" className={roleTones[role]}/>{roleLabels[role]}</dt><dd>{count}</dd>
            </div>)}
          </dl>
        </dd>
      </div>
    </dl>
    <section className="team-directory" aria-labelledby="team-directory-title">
      <div className="team-directory-head"><h2 id="team-directory-title">Directorio de personal</h2>
        <span aria-live="polite">{filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}</span></div>
      <div className="team-filters">
        <label>Buscar<input type="search" placeholder="Nombre, correo o teléfono" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }}/></label>
        <label>Rol<select value={role} onChange={e => { setRole(e.target.value); setPage(0) }}>
          <option value="">Todos</option>{roles.map(role => <option key={role} value={role}>{roleLabels[role]}</option>)}</select></label>
        <label>Estado<select value={status} onChange={e => { setStatus(e.target.value); setPage(0) }}>
          <option value="">Todos</option><option value="Active">Activos</option><option value="Inactive">Inactivos</option></select></label>
        <button disabled={!search && !role && !status} onClick={clear}>Limpiar filtros</button>
      </div>
      {filtered.length ? <TeamTable actorId={actor.id} members={filtered.slice(index * size, (index + 1) * size)}
        onOpen={(action, member, button) => open({ action, member }, button)}/> :
        <p role="status" className="team-empty">No hay miembros que coincidan con la búsqueda y los filtros.</p>}
      {pages > 1 && <nav className="team-pager" aria-label="Paginación del equipo">
        <button disabled={!index} onClick={() => setPage(index - 1)}>Anterior</button><span>Página {index + 1} de {pages}</span>
        <button disabled={index + 1 === pages} onClick={() => setPage(index + 1)}>Siguiente</button></nav>}
    </section>
    <p className="team-feedback" role="status">{message}</p>
    {teamService.memoryOnly && <p className="team-hint">El almacenamiento local no está disponible. Los cambios se conservarán solo en esta pestaña hasta recargar.</p>}
    {dialog && <TeamMemberModal teamService={teamService} dialog={dialog} onClose={close} onSave={text => {
      if (dialog.action === 'create') clear()
      setMembers(teamService.list()); setMessage(text); close()
    }}/>}
  </div>
}
