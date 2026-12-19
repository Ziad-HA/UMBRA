import { Fragment, useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Countdown from './Countdown.jsx'
import ProductModal from './ProductModal.jsx'
import { DROP_DATE, SOCIAL } from './config.js'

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
  { name: 'Umbra Heavy Hoodie', note: 'Black / 480 gsm', price: 'EGP 1,650', shape: 'hoodie', tag: 'New' },
  { name: 'Void Tee', note: 'Black / oversized', price: 'EGP 790', shape: 'tee', tag: 'New' },
  { name: 'Shade Cargo', note: 'Washed black', price: 'EGP 1,450', shape: 'pants' },
  { name: 'Eclipse Zip Hoodie', note: 'Charcoal / boxy', price: 'EGP 1,850', shape: 'hoodie' },
  { name: 'Night Cap', note: 'Black / one size', price: 'EGP 450', shape: 'cap', sizes: ['One size'] },
  { name: 'Dusk Longsleeve', note: 'Off-black / heavy', price: 'EGP 950', shape: 'tee' },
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
        </>
      )}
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

export default function Sections() {
  const root = useRef(null)
  const [active, setActive] = useState(null)
  const close = useCallback(() => setActive(null), [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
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

        // Manifesto lines slide up from masks.
        gsap.to('.manifesto-text .ln > span', {
          y: 0, duration: 1.1, ease: 'power4.out', stagger: 0.12,
          scrollTrigger: { trigger: '.manifesto-text', start: 'top 80%', once: true },
        })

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
    <div ref={root}>
      <section className="section" id="drop" aria-labelledby="drop-h">
        <div className="section-head">
          <h2 className="display reveal-words" id="drop-h"><Words text="Drop 01" /></h2>
          <span className="label">06 pieces / limited</span>
        </div>
        <Countdown to={DROP_DATE} />
        <div className="grid">
          {PRODUCTS.map((p) => (
            <article className="card" key={p.name}>
              <button type="button" className="card-btn" onClick={() => setActive(p)} aria-label={`${p.name}, ${p.price}. View details`}>
                <div className="card-media">
                  {p.tag && <span className={`card-tag label ${p.tag === 'New' ? 'new' : ''}`}>{p.tag}</span>}
                  <Sil shape={p.shape} />
                  <span className="card-view label" aria-hidden="true">View</span>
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

      <section className="section manifesto" id="manifesto" aria-labelledby="man-h">
        <p className="label" style={{ marginBottom: 28 }} id="man-h">Manifesto</p>
        <h2 className="display manifesto-text">
          <span className="ln"><span>We do not</span></span>
          <span className="ln"><span>chase the light.</span></span>
          <span className="ln"><span>We wear the <em>dark</em>.</span></span>
        </h2>
        <p className="manifesto-sub reveal-words">
          <Words text="UMBRA is streetwear for people who move after midnight. Heavy cotton, clean cuts, no logos shouting for attention." />
        </p>
      </section>

      <section className="section" id="lookbook" aria-labelledby="look-h">
        <div className="section-head">
          <h2 className="display reveal-words" id="look-h"><Words text="Lookbook" /></h2>
          <span className="label">Season 01</span>
        </div>
        <div className="look">
          {LOOKS.map((l) => (
            <div className={`look-panel ${l.cls}`} key={l.cap}>
              <div className="inner"><span className="display" aria-hidden="true">UMBRA</span></div>
              <span className="look-cap label">{l.cap}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p className="label" style={{ marginBottom: 20 }}>Follow the drop</p>
        <div className="socials">
          <a href={`https://www.instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noopener noreferrer" aria-label="UMBRA on Instagram (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
            </svg>
            Instagram
          </a>
          <a href={`https://www.tiktok.com/@${SOCIAL.tiktok}`} target="_blank" rel="noopener noreferrer" aria-label="UMBRA on TikTok (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3a7 7 0 0 1-3.8-1.2v6.2a5.8 5.8 0 1 1-5-5.7v3.1a2.8 2.8 0 1 0 1.9 2.6V3z" />
            </svg>
            TikTok
          </a>
        </div>
        <div className="footer-big display" aria-hidden="true" style={{ marginTop: 64 }}>Umbra</div>
        <div className="footer-bar label">
          <span>© 2026 UMBRA</span>
          <span>Cairo</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>

      {active && <ProductModal product={active} art={<Sil shape={active.shape} />} onClose={close} />}
    </div>
  )
}
