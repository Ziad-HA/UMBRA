import { Fragment, useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Countdown from './Countdown.jsx'
import { EclipseDisc, PhaseHead, PhaseRail } from './Eclipse.jsx'
import { cardShadow, phaseFromProgress } from './eclipse-config.jsx'
import ProductModal from './ProductModal.jsx'
import { LogoMark } from './Logo.jsx'
import { SOCIAL } from './config.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/* Simple silhouettes until real product photos are added. */
const SHAPES = {
  hoodie: 'M34 24 Q35 7 50 6 Q65 7 66 24 L88 44 L92 78 L82 80 L74 56 L72 91 L28 91 L26 56 L18 80 L8 78 L12 44 Z',
  tee: 'M32 14 Q50 24 68 14 L90 28 L80 44 L72 38 L72 88 L28 88 L28 38 L20 44 L10 28 Z',
  pants: 'M30 8 H70 L74 92 H54 L50 40 L46 92 H26 Z',
  cap: 'M14 62 Q14 30 50 30 Q86 30 86 62 L97 66 Q97 72 86 70 L14 70 Q3 72 3 66 Z',
}

// Placeholder catalogue — swap names, prices and images for the real ones.
const PRODUCTS = [
  { slug: 'umbra-heavy-hoodie', name: 'Umbra Heavy Hoodie', note: 'Black / 480 gsm', price: 'EGP 1,650', shape: 'hoodie', tag: 'New', sizes: ['S','M','L','XL'] },
  { slug: 'void-tee', name: 'Void Tee', note: 'Black / oversized', price: 'EGP 790', shape: 'tee', tag: 'New', sizes: ['S','M','L','XL'] },
  { slug: 'shade-cargo', name: 'Shade Cargo', note: 'Washed black', price: 'EGP 1,450', shape: 'pants', sizes: ['S','M','L','XL'] },
  { slug: 'eclipse-zip-hoodie', name: 'Eclipse Zip Hoodie', note: 'Charcoal / boxy', price: 'EGP 1,850', shape: 'hoodie', sizes: ['S','M','L','XL'] },
  { slug: 'night-cap', name: 'Night Cap', note: 'Black / one size', price: 'EGP 450', shape: 'cap', sizes: ['One size'] },
  { slug: 'dusk-longsleeve', name: 'Dusk Longsleeve', note: 'Off-black / heavy', price: 'EGP 950', shape: 'tee', sizes: ['S','M','L','XL'] },
]

const LOOKS = [
  { cls: 'tall', cap: 'Look 01' },
  { cls: '', cap: 'Look 02' },
  { cls: '', cap: 'Look 03' },
]

function Sil({ shape }) {
  return (
    <svg viewBox="0 0 100 100" fill="#0a0a0a" stroke="rgba(236,233,228,0.5)" strokeWidth="0.8" strokeLinejoin="round" aria-hidden="true">
      <path d={SHAPES[shape]} />
      {shape === 'hoodie' && (
        <>
          <path d="M38 24 Q50 44 62 24" fill="none" />
          <path d="M45 36 V50 M55 36 V50" fill="none" />
          <path d="M36 68 H64 L67 82 H33 Z" fill="none" />
          <path d="M28 84 H72" fill="none" />
        </>
      )}
      {shape === 'tee' && <path d="M40 18 Q50 26 60 18 M28 80 H72" fill="none" />}
      {shape === 'pants' && <path d="M30 16 H70 M38 30 L44 44 M62 30 L56 44 M27 84 H45 M55 84 H73" fill="none" />}
      {shape === 'cap' && <path d="M50 30 V62 M32 36 Q38 52 36 62 M68 36 Q62 52 64 62" fill="none" />}
    </svg>
  )
}

/* Splits text into masked words so they can rise in one by one. */
function Words({ text }) {
  return text.split(' ').map((w, i) => (
    <Fragment key={i}>
      <span className="w"><span>{w}</span></span>{' '}
    </Fragment>
  ))
}

/* Manifesto words: fully coloured by default (reduced motion / no JS);
   GSAP dims then fills them word by word as the pinned section scrolls. */
function ManifestoWords({ text, accent = '' }) {
  return text.split(' ').map((w, i) => (
    <Fragment key={i}>
      <span className={'mw' + (w === accent ? ' mw-accent' : '')}>{w}</span>{' '}
    </Fragment>
  ))
}

export default function Sections({ addToCart, wishlist = [], toggleWishlist }) {
  const root = useRef(null)
  const [active, setActive] = useState(null)
  const [phase, setPhase] = useState(0)
  const [railOn, setRailOn] = useState(false)
  const close = useCallback(() => setActive(null), [])

  useGSAP(
    () => {
      // Eclipse rail: shadow crosses the disc as the page darkens.
      const rail = root.current
      const setEclipse = (v) => rail?.style.setProperty('--eclipse', v.toFixed(3))
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        ScrollTrigger.create({
          trigger: rail, start: 'top 75%', end: 'bottom bottom', scrub: true,
          onToggle: (self) => setRailOn(self.isActive),
          onUpdate: (self) => { setEclipse(self.progress); setPhase(phaseFromProgress(self.progress)) },
        })
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        // Static phases: rail appears per section without scrubbing.
        gsap.utils.toArray('.phase-section').forEach((sec, i) => {
          ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 40%',
            onToggle: (self) => { if (self.isActive) { setRailOn(true); setPhase(i); setEclipse(i / 2) } } })
        })
      })
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set('.card', { opacity: 0, y: 40 })
        // Product cards: batch reveal.
        ScrollTrigger.batch('.card', {
          start: 'top 88%',
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12 }),
        })

        // Headings and body copy rise in word by word.
        gsap.utils.toArray('.reveal-words').forEach((el) => {
          gsap.from(el.querySelectorAll('.w > span'), {
            yPercent: 115, duration: 0.9, ease: 'power4.out', stagger: 0.05,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          })
        })

        // Pinned manifesto (sticky stage + scrub, the pattern that is
        // reliable on his devices): words fill with colour one by one
        // while the eclipse shadow crosses the disc behind them —
        // Phase 02 darkening, in step with the phase rail.
        const manifestoTl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: '.manifesto', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        })
        manifestoTl
          .fromTo('.manifesto-eclipse', { '--shadow-x': '74%' }, { '--shadow-x': '6%', duration: 1 }, 0)
          .fromTo('.manifesto-text .mw',
            { color: 'rgba(236, 231, 220, 0.14)' },
            {
              color: (i, el) => (el.classList.contains('mw-accent') ? '#c4b299' : '#ece9e4'),
              duration: 0.12, stagger: 0.055,
            }, 0)
          .fromTo('.manifesto-sub .mw',
            { color: 'rgba(236, 231, 220, 0.14)' },
            { color: 'rgba(236, 231, 220, 0.72)', duration: 0.08, stagger: 0.016 }, 0.52)

        // Lookbook parallax (animate children, never the trigger itself).
        gsap.utils.toArray('.look-panel').forEach((panel) => {
          gsap.fromTo(panel.querySelector('.inner'), { yPercent: -8 }, {
            yPercent: 8, ease: 'none',
            scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
          })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="eclipse-journey">
      <PhaseRail phase={phase} on={railOn} />
      <section className="section phase-section phase-1" id="drop" aria-labelledby="drop-h">
        <PhaseHead phase={0} />
        <div className="section-head">
          <h2 className="display reveal-words" id="drop-h"><Words text="Drop 01" /></h2>
          <span className="label">06 pieces / limited</span>
        </div>
        <Countdown />
        <div className="grid">
          {PRODUCTS.map((p, i) => (
            <article className="card" key={p.name}>
              <button type="button" className={'wishlist-toggle card-wishlist' + (wishlist.includes(p.slug) ? ' is-saved' : '')} aria-label={wishlist.includes(p.slug) ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`} aria-pressed={wishlist.includes(p.slug)} onClick={() => toggleWishlist?.(p.slug, p.name)}>{wishlist.includes(p.slug) ? '♥' : '♡'}</button>
              <button type="button" className="card-btn" onClick={() => setActive(p)} aria-label={`${p.name}, ${p.price}. Quick view`}>
                <div className="card-media">
                  <EclipseDisc className="card-eclipse" shadow={cardShadow(i)} />
                  <span className="card-index label" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{p.tag && <span className={`card-tag label ${p.tag === 'New' ? 'new' : ''}`}>{p.tag}</span>}
                  <Sil shape={p.shape} />
                  <span className="card-phase label" aria-hidden="true">Phase {String(i + 1).padStart(2, '0')}</span>
                  <span className="card-view label" aria-hidden="true">Quick view ↗</span>
                </div>
                <div className="card-meta">
                  <span>{p.name}<small>{p.note}</small></span>
                  <span>{p.price}</span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="manifesto phase-section phase-2" id="manifesto" aria-labelledby="man-h">
        <div className="manifesto-sticky">
          <PhaseHead phase={1} />
          <EclipseDisc className="manifesto-eclipse" shadow="6%" />
          <LogoMark className="manifesto-mark" />
          <p className="label" style={{ marginBottom: 28 }} id="man-h">Manifesto</p>
          <h2 className="display manifesto-text">
            <span className="ln"><ManifestoWords text="We do not" /></span>
            <span className="ln"><ManifestoWords text="chase the light." /></span>
            <span className="ln"><ManifestoWords text="We wear the dark." accent="dark." /></span>
          </h2>
          <p className="manifesto-sub">
            <ManifestoWords text="UMBRA is streetwear for people who move after midnight. Heavy cotton, clean cuts, no logos shouting for attention." />
          </p>
        </div>
      </section>

      <section className="section phase-section phase-3" id="lookbook" aria-labelledby="look-h">
        <PhaseHead phase={2} />
        <div className="section-head">
          <h2 className="display reveal-words" id="look-h"><Words text="Lookbook" /></h2>
          <span className="label">Season 01</span>
        </div>
        <div className="look">
          {LOOKS.map((l, i) => (
            <div className={`look-panel ${l.cls}`} key={l.cap}>
              <div className="inner"><EclipseDisc className="look-eclipse" shadow={`${58 - i * 24}%`} /><LogoMark className="look-mark" /><span className="display" aria-hidden="true">UMBRA</span></div>
              <span className="look-cap label">{l.cap} · Phase {String(i + 1).padStart(2, '0')}</span>
            </div>
          ))}
        </div>
      </section>



      {active && <ProductModal product={active} art={<Sil shape={active.shape} />} onClose={close} onAdd={(size) => { addToCart?.(active, size); close() }} saved={wishlist.includes(active.slug)} onToggleWishlist={() => toggleWishlist?.(active.slug, active.name)} />}
    </div>
  )
}
