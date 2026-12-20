/* Eclipse phase components. Settings: eclipse-config.jsx.
   Styles: search "Eclipse phases" in styles.css. */
import { PHASES, SHADOW_START } from './eclipse-config.jsx'

/* One eclipse disc: bone light with a shadow disc crossing it.
   Pure CSS (see .eclipse-disc in styles.css), no images. */
export function EclipseDisc({ className = '', shadow = '55%' }) {
  return (
    <span className={'eclipse-disc ' + className} style={{ '--shadow-x': shadow }} aria-hidden="true">
      <i />
    </span>
  )
}

/* "Phase 01 — First contact" heading above each section. */
export function PhaseHead({ phase }) {
  const shadow = `${SHADOW_START - (phase / Math.max(1, PHASES.length - 1)) * (SHADOW_START - 8)}%`
  return (
    <p className="phase-head label">
      <EclipseDisc shadow={shadow} /> Phase {PHASES[phase].n} — {PHASES[phase].name}
    </p>
  )
}

/* Fixed rail: its shadow advances with the --eclipse scroll
   progress set in Sections.jsx. Decorative only. */
export function PhaseRail({ phase, on }) {
  return (
    <div className={'phase-rail' + (on ? ' is-on' : '')} aria-hidden="true">
      <EclipseDisc className="rail-disc" shadow="calc((1 - var(--eclipse, 0)) * 78%)" />
      <span className="phase-rail-label label">Phase {PHASES[phase].n}</span>
      <span className="phase-rail-track"><i /></span>
    </div>
  )
}
