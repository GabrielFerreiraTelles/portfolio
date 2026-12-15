import type { CSSProperties } from 'react'

const paths = {
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  right: <><path d="M4 12h16m-6-6 6 6-6 6" /></>,
  down: <><path d="M12 4v16m-6-6 6 6 6-6" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></>,
  left: <path d="M20 12H4m6-6-6 6 6 6" />,
  pause: <><path d="M8 5v14M16 5v14" /></>,
  play: <path d="m8 4 12 8-12 8Z" />,
  motion: <><path d="M3 8h5M2 12h4M3 16h5" /><circle cx="15" cy="12" r="7" /><path d="m13 9 4 3-4 3" /></>,
  code: <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18" /></>,
  github: <><path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7M15 22v-3.4c0-1 .1-1.5-.5-2.1 3.5-.4 7.2-1.7 7.2-7.7 0-1.7-.6-3-1.6-4.1.2-.4.7-2-.2-4 0 0-1.3-.4-4.2 1.6a14.2 14.2 0 0 0-7.6 0C5.2.3 3.9.7 3.9.7 3 2.7 3.5 4.3 3.7 4.7a5.9 5.9 0 0 0-1.6 4.1c0 6 3.6 7.3 7.1 7.7-.5.5-.6 1.1-.6 2.1V22" transform="translate(1 1) scale(.9)" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7 10v7m4 0v-7m0 3c0-4 6-4 6 0v4M7 7h.01" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 7 9 6 9-6" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m7 9 3 3-3 3m6 0h4" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" /></>,
  layout: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 9h18M9 9v12" /></>,
  layers: <><path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
  spark: <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 11h18m-14 4h2m3 0h2" /></>,
  graduation: <><path d="m2 8 10-5 10 5-10 5Z M6 10v6c3 3 9 3 12 0v-6 M22 8v8" /></>,
  team: <><circle cx="9" cy="7" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3 M16 4a3 3 0 0 1 0 6 M21 21v-3a6 6 0 0 0-3-5" /></>,
}

export type IconName = keyof typeof paths

export function Icon({ name, size = 20, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} style={style}>{paths[name]}</svg>
}
