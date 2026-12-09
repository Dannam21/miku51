import { currentAdminId } from '../pages/team/currentAdminAdapter'
import type { Member } from '../pages/team/types'

// Fictional contacts use example.test and the reserved 555-01xx phone range.
export const teamSeed: readonly Member[] = [
  { id: currentAdminId, name: 'Lucía Valverde', email: 'lucia@example.test', phone: '+1 202 555 0101', role: 'Admin', status: 'Active', startDate: '2025-01-06' },
  { id: 'staff-002', name: 'Mateo Quispe', email: 'mateo@example.test', phone: '+1 202 555 0102', role: 'Kitchen', status: 'Active', startDate: '2025-02-03' },
  { id: 'staff-003', name: 'Camila Ríos', email: 'camila@example.test', phone: '+1 202 555 0103', role: 'Waiter', status: 'Active', startDate: '2025-03-12' },
  { id: 'staff-004', name: 'Diego Salazar', email: 'diego@example.test', phone: '+1 202 555 0104', role: 'Waiter', status: 'Active', startDate: '2025-04-21' },
  { id: 'staff-005', name: 'Elena Flores', email: 'elena@example.test', phone: '+1 202 555 0105', role: 'Admin', status: 'Active', startDate: '2025-05-09' },
  { id: 'staff-006', name: 'Andrés Paredes', email: 'andres@example.test', phone: '+1 202 555 0106', role: 'Kitchen', status: 'Inactive', startDate: '2025-06-17' },
  { id: 'staff-007', name: 'Valeria Huamán', email: 'valeria@example.test', phone: '+1 202 555 0107', role: 'Waiter', status: 'Inactive', startDate: '2025-08-04' },
  { id: 'staff-008', name: 'Nicolás Vera', email: 'nicolas@example.test', phone: '+1 202 555 0108', role: 'Kitchen', status: 'Active', startDate: '2025-10-15' },
]
