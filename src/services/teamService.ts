import { hasPermission, type PermissionAction } from '../config/permissions'
import { demoRestaurant } from '../mocks/auth'
import { teamSeed } from '../mocks/team'
import { roleLabels, statusLabels, type Member, type MemberInput, type Status } from '../pages/team/types'
import type { User } from '../types/auth'

// Browser-only simulation. Store fictional staff profiles, never credentials.
// Memory fallback keeps the current tab usable if localStorage is unavailable.
const baseKey = 'miku51.team.v1'
const stores = new Map<string, { members: Member[]; memoryOnly: boolean }>()
const lima = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' })

export class TeamError extends Error {
  field?: keyof MemberInput
  constructor(message: string, field?: keyof MemberInput) {
    super(message)
    this.field = field
  }
}
function normalize(input: MemberInput): MemberInput {
  const name = input.name.trim().replace(/\s+/g, ' ')
  const email = input.email.trim().toLowerCase()
  const phone = input.phone.trim()
  if (!name) throw new TeamError('Escribe el nombre completo.', 'name')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new TeamError('Escribe un correo electrónico válido.', 'email')
  if (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
    throw new TeamError('Usa entre 7 y 15 dígitos. Puedes incluir el prefijo internacional.', 'phone')
  }
  if (!Object.hasOwn(roleLabels, input.role)) throw new TeamError('Selecciona un rol válido.', 'role')
  return { name, email, phone, role: input.role }
}

function validateStore(raw: string): Member[] {
  const rows: unknown = JSON.parse(raw)
  if (!Array.isArray(rows)) throw new Error()
  const ids = new Set<string>()
  const emails = new Set<string>()
  const members = rows.map((row): Member => {
    const profile = normalize(row)
    if (typeof row.id !== 'string' || !row.id.trim() || ids.has(row.id) || emails.has(profile.email)
      || !Object.hasOwn(statusLabels, row.status) || !/^\d{4}-\d{2}-\d{2}$/.test(row.startDate)
      || new Date(row.startDate).toISOString().slice(0, 10) !== row.startDate) throw new Error()
    ids.add(row.id)
    emails.add(profile.email)
    return { ...profile, id: row.id, startDate: row.startDate, status: row.status }
  })
  return members
}
function profileFor(rows: Member[], input: MemberInput, currentAdminId: string, id?: string) {
  const profile = normalize(input)
  if (rows.some(m => m.email === profile.email && m.id !== id)) throw new TeamError('Este correo ya pertenece a otro miembro.', 'email')
  if (id === currentAdminId && profile.role !== 'Admin') throw new TeamError('Debes conservar tu rol de administrador.', 'role')
  return profile
}
export function createTeamService(actor: User) {
  const demo = actor.restaurantId === demoRestaurant.id
  const key = demo ? baseKey : `${baseKey}:${actor.restaurantId}`
  const store = stores.get(key) ?? { members: [], memoryOnly: false }
  stores.set(key, store)
  const self: Member = {
    id: actor.id, name: actor.name, email: actor.email, phone: actor.phone ?? '',
    role: actor.role, status: actor.status, startDate: lima.format(new Date()),
  }

  function withActor(rows: Member[]) {
    const byId = rows.findIndex(member => member.id === actor.id)
    const index = byId >= 0 ? byId : rows.findIndex(member => member.email === actor.email)
    if (index < 0) return [self, ...rows]
    return rows.map((member, position) => position === index
      ? { ...member, id: actor.id, role: actor.role, status: actor.status }
      : member)
  }

  function save(rows: Member[]) {
    store.members = rows
    if (store.memoryOnly) return
    try { localStorage.setItem(key, JSON.stringify(rows)) } catch { store.memoryOnly = true }
  }

  function list(): Member[] {
    let stored: string | null = null
    if (!store.memoryOnly) {
      try { stored = localStorage.getItem(key) } catch { store.memoryOnly = true }
    }
    if (stored !== null) {
      try { store.members = validateStore(stored) }
      catch { store.members = withActor(demo ? [...teamSeed] : []) }
    } else if (!store.members.length) {
      save(withActor(demo ? [...teamSeed] : []))
    }
    return withActor(store.members).map(member => ({ ...member }))
  }

  function requirePermission(action: PermissionAction) {
    if (actor.status !== 'Active' || !hasPermission(actor.role, 'team', action)) {
      throw new TeamError('No tienes permiso para modificar este equipo.')
    }
  }

  function replace(id: string, edit: (member: Member, rows: Member[]) => Member) {
    const rows = list()
    const index = rows.findIndex(m => m.id === id)
    if (index < 0) throw new TeamError('El miembro ya no está en el equipo.')
    rows[index] = edit(rows[index], rows)
    save(rows)
  }

  return {
    actorId: actor.id,
    list,
    get memoryOnly() { return store.memoryOnly },
    create(input: MemberInput) {
      requirePermission('create')
      const rows = list()
      const member: Member = { ...profileFor(rows, input, actor.id), id: crypto.randomUUID(), startDate: lima.format(new Date()), status: 'Active' }
      save([member, ...rows])
      return { ...member }
    },
    update(id: string, input: Partial<MemberInput>) {
      requirePermission('edit')
      replace(id, (member, rows) => ({ ...member, ...profileFor(rows, { ...member, ...input }, actor.id, id) }))
    },
    changeStatus(id: string, status: Status) {
      requirePermission('edit')
      if (!Object.hasOwn(statusLabels, status)) throw new TeamError('Estado desconocido.')
      if (id === actor.id && status !== 'Active') throw new TeamError('No puedes desactivar tu propio perfil.')
      replace(id, member => ({ ...member, status }))
    },
  }
}

export type TeamService = ReturnType<typeof createTeamService>
