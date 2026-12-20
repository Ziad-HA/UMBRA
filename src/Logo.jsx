import { useId } from 'react'

/* UMBRA identity: a faceted shield-U — slanted pillars, chamfered base —
   eclipsed off-centre by a shadow disc biting the top-right pillar.
   Bronze crescent rim + diamond point; bone on near-black. The same
   mark ships as /logo.svg, /logo-mark.svg and /favicon.svg in public/. */
export function LogoMark({ className = '' }) {
  const maskId = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect x="0" y="0" width="64" height="64" fill="#fff" />
        <circle cx="47" cy="12" r="11" fill="#000" />
      </mask>
      <path
        d="M11 6 H23 L25 32 L28 37 H36 L39 32 L41 14 H53 L51 40 L44 54 H20 L13 40 Z"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
      <path d="M41 21.2 A11 11 0 0 0 53 21.2" fill="none" stroke="var(--bronze)" strokeWidth="2.5" />
      <polygon points="32,43 34.5,46.5 32,50 29.5,46.5" fill="var(--bronze)" />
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
