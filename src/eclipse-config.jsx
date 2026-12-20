/* ============================================================
   Eclipse phase settings — everything tunable in one place.
   The components that use these live in Eclipse.jsx.
   ============================================================ */

// Section phases, in scroll order. Add/remove entries here and
// give the new section a matching .phase-N background in
// styles.css (search "Eclipse phases").
export const PHASES = [
  { n: '01', name: 'First contact' },
  { n: '02', name: 'The shadow deepens' },
  { n: '03', name: 'Near totality' },
]

// Shadow position across the disc, in % of disc width.
// 78 = first contact (mostly lit), 0 = totality (fully covered).
export const SHADOW_START = 78
export const SHADOW_END = 0

// Product cards: each piece sits one step deeper into the eclipse.
// First card shadow, and how much darker each next card gets.
export const CARD_SHADOW_START = 72
export const CARD_SHADOW_STEP = 13

export const cardShadow = (index) => `${CARD_SHADOW_START - (index % 6) * CARD_SHADOW_STEP}%`

// Which phase a 0..1 scroll progress falls in.
export const phaseFromProgress = (progress) =>
  Math.min(PHASES.length - 1, Math.floor(progress * PHASES.length))
