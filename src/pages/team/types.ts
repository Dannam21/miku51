export const roleLabels = { Admin: 'Administrador', Waiter: 'Mesero', Kitchen: 'Cocina' } as const
export const statusLabels = { Active: 'Activo', Inactive: 'Inactivo' } as const
export type Role = keyof typeof roleLabels
export type Status = keyof typeof statusLabels
export type MemberInput = { name: string; email: string; phone: string; role: Role }
export type Member = MemberInput & { id: string; startDate: string; status: Status }
export type MemberAction = 'details' | 'edit' | 'role' | 'status'
export type TeamDialog = { action: 'create' } | { action: MemberAction; member: Member }
export const formatDate = (date: string) => date.split('-').reverse().join('/')
export const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts[0][0] + (parts.length > 1 ? parts.at(-1)![0] : '')).toLocaleUpperCase('es')
}
