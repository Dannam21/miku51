const paths = {
  home: 'M3 10l9-7 9 7M5 9v12h5v-6h4v6h5V9',
  sales: 'M3 3v18h18M7 15l5-5 4 3 5-7m-5 0h5v5',
  book: 'M12 5C9 3 6 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1v15',
  inventory: 'M3 9h18v12H3zM3 9l3-6h12l3 6m-9-6v6m-3 4h6',
  tag: 'M3 12l9-9h9v9l-9 9-9-9zm14-5h.01',
  chart: 'M3 21h18M6 17v-5m6 5V4m6 13V8',
  team: 'M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m14-6a4 4 0 0 1 4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8-8a4 4 0 0 1 0 8',
  agents: 'M12 2v4M4 6h16v14H4zM8 11h.01M16 11h.01M9 16h6M2 11v4m20-4v4',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 2h4l1 3 3 1 3-1 2 4-2 2v2l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-2L1 9l2-4 3 1 3-1z',
  chevron: 'm6 9 6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm6 6 12 12M18 6 6 18',
  bell: 'M18 8a6 6 0 0 0-12 0c0 6-3 7-3 9h18c0-2-3-3-3-9M10 21h4',
  location: 'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  check: 'm5 12 4 4L19 6',
  warning: 'M12 3 2 20h20L12 3Zm0 6v5m0 3h.01',
  purchase: 'M5 8h14l2 13H3L5 8Zm4 3V6a3 3 0 0 1 6 0v5',
  waste: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 3v7m4-7v7',
  logout: 'M10 4H4v16h6m4-12 4 4-4 4m4-4H9',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
