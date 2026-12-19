import { useId } from 'react'

/* UMBRA identity: a geometric U eclipsed by a shadow disc.
   Bone on near-black with a muted bronze corona rim — the same mark
   ships as /logo.svg, /logo-mark.svg and /favicon.svg in public/. */
export function LogoMark({ className = '' }) {
  const maskId = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect x="0" y="0" width="64" height="64" fill="#fff" />
        <circle cx="32" cy="14" r="12" fill="#000" />
      </mask>
      <path
        d="M12 10 V34 A20 20 0 0 0 52 34 V10 H41 V34 A9 9 0 0 1 23 34 V10 Z"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
      <path d="M20 14 A12 12 0 0 0 44 14" fill="none" stroke="var(--bronze)" strokeWidth="2.5" />
    </svg>
  )
}

export default function Logo({ className = '', word = true }) {
  return (
    <span className={`logo-lockup ${className}`}>
      <LogoMark className="logo-mark" />
      {word && <span className="logo-word">UMBRA</span>}
    </span>
  )
}
