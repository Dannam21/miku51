import { teamSeed } from '../mocks/team'
import { currentAdminId } from '../pages/team/currentAdminAdapter'
import { roleLabels, statusLabels, type Member, type MemberInput, type Status } from '../pages/team/types'

// Browser-only simulation. Store fictional staff profiles, never credentials.
// Memory fallback keeps the current tab usable if localStorage is unavailable.
const key = 'miku51.team.v1'
let memory: Member[] = []
let memoryOnly = false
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
  if (!members.some(m => m.id === currentAdminId && m.role === 'Admin' && m.status === 'Active')) throw new Error()
  return members
}
function save(rows: Member[]) {
  memory = rows
  if (!memoryOnly) {
    try { localStorage.setItem(key, JSON.stringify(rows)) } catch { memoryOnly = true }
  }
}
function list(): Member[] {
  if (!memoryOnly) {
    let stored: string | null = null
    try { stored = localStorage.getItem(key) } catch { memoryOnly = true }
    if (stored !== null) {
      try { memory = validateStore(stored) }
      catch { save(teamSeed.map(m => ({ ...m }))) }
    } else if (!memoryOnly || !memory.length) {
      save(teamSeed.map(m => ({ ...m })))
    }
  }
  return memory.map(m => ({ ...m }))
}
function profileFor(rows: Member[], input: MemberInput, id?: string) {
  const profile = normalize(input)
  if (rows.some(m => m.email === profile.email && m.id !== id)) throw new TeamError('Este correo ya pertenece a otro miembro.', 'email')
  if (id === currentAdminId && profile.role !== 'Admin') throw new TeamError('Debes conservar tu rol de administrador.', 'role')
  return profile
}
function replace(id: string, edit: (member: Member, rows: Member[]) => Member) {
  const rows = list()
  const index = rows.findIndex(m => m.id === id)
  if (index < 0) throw new TeamError('El miembro ya no está en el equipo.')
  rows[index] = edit(rows[index], rows)
  save(rows)
}
export const teamService = {
  list,
  get memoryOnly() { return memoryOnly },
  create(input: MemberInput) {
    const rows = list()
    const member: Member = { ...profileFor(rows, input), id: crypto.randomUUID(), startDate: lima.format(new Date()), status: 'Active' }
    save([member, ...rows])
    return { ...member }
  },
  update(id: string, input: Partial<MemberInput>) {
    replace(id, (member, rows) => ({ ...member, ...profileFor(rows, { ...member, ...input }, id) }))
  },
  changeStatus(id: string, status: Status) {
    if (!Object.hasOwn(statusLabels, status)) throw new TeamError('Estado desconocido.')
    if (id === currentAdminId && status !== 'Active') throw new TeamError('No puedes desactivar tu propio perfil.')
    replace(id, member => ({ ...member, status }))
  },
}
