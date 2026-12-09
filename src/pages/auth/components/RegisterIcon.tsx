const icons = {
  person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  addPerson: 'M14 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm7 5v6m-3-3h6',
  mail: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 2 10 6 10-6',
  phone: 'M8 4h-3a2 2 0 0 0-2 2c0 8.3 6.7 15 15 15a2 2 0 0 0 2-2v-3l-4-2-2 2a12 12 0 0 1-6-6l2-2-2-4Z',
  store: 'M3 9 5 4h14l2 5v2a3 3 0 0 1-5 2 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-5-2V9Zm0 0h18M5 14v7h14v-7m-9 7v-5h4v5',
  utensils: 'M4 3v5a3 3 0 0 0 6 0V3M7 3v18m11-18c-2 2-3 5-3 9h4m0-9v18',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  card: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm9 5h5m-5 4h5M9 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM5 16a2.5 2.5 0 0 1 5 0',
}

export type RegisterIconName = keyof typeof icons

export function RegisterIcon({ name }: { name: RegisterIconName }) {
  return (
    <svg className="auth-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  )
}
