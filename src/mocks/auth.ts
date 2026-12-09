import type { Restaurant, User } from '../types/auth'

export const demoRestaurant: Restaurant = {
  id: 'miku51',
  name: 'Restaurante Miku51',
  location: 'Lima, Perú',
  mainBranchId: 'main',
  branches: [{ id: 'main', name: 'Restaurante Miku51', location: 'Lima, Perú', label: 'Sede principal' }],
}

export const demoAdminId = 'staff-001'

// Public fixtures for the frontend demo. IDs match the existing Team fixtures.
export const demoUsers: readonly User[] = [
  { id: demoAdminId, name: 'Lucía Valverde', email: 'lucia@example.test', phone: '+1 202 555 0101', role: 'Admin', status: 'Active', restaurantId: demoRestaurant.id, branchId: 'main' },
  { id: 'staff-002', name: 'Mateo Quispe', email: 'mateo@example.test', phone: '+1 202 555 0102', role: 'Kitchen', status: 'Active', restaurantId: demoRestaurant.id, branchId: 'main' },
  { id: 'staff-003', name: 'Camila Ríos', email: 'camila@example.test', phone: '+1 202 555 0103', role: 'Waiter', status: 'Active', restaurantId: demoRestaurant.id, branchId: 'main' },
  { id: 'staff-006', name: 'Andrés Paredes', email: 'andres@example.test', phone: '+1 202 555 0106', role: 'Kitchen', status: 'Inactive', restaurantId: demoRestaurant.id, branchId: 'main' },
]

export const demoPassword = 'Miku51-Demo!'
