import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Hero from './Hero.jsx'
import Sections from './Sections.jsx'
import Sound from './Sound.jsx'
import Cursor from './Cursor.jsx'
import { SOCIAL } from './config.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function Loader({ pct, done }) {
  const bar = useRef(null)
  useGSAP(() => {
    gsap.to(bar.current, { scaleX: pct, duration: 0.4, ease: 'power2.out' })
  }, { dependencies: [pct] })
  return (
    <div className={`loader${done ? ' done' : ''}`} role="status" aria-live="polite">
      <div className="loader-inner">
        <div className="loader-word">UMBRA</div>
        <div className="loader-bar"><i ref={bar} /></div>
        <div className="loader-pct label">{Math.round(pct * 100)}%</div>
      </div>
    </div>
  )
}

export default function App() {
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const [menu, setMenu] = useState(false)

  const onReady = useCallback((p) => {
    setPct(p)
    if (p >= 1) setTimeout(() => { setDone(true); ScrollTrigger.refresh() }, 450)
  }, [])

  // Mobile menu: Esc closes, page scroll is locked while open.
  useEffect(() => {
    if (!menu) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const go = () => setMenu(false)

  return (
    <>
      <a className="skip" href="#drop">Skip to the drop</a>
      <Loader pct={pct} done={done} />
      <Cursor />
      <header className="nav">
        <a className="nav-logo" href="#top" aria-label="UMBRA home">UMBRA</a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#drop">Drop</a>
          <a href="#manifesto">Manifesto</a>
          <a href="#lookbook">Lookbook</a>
        </nav>
        <button
          type="button"
          className={`nav-burger${menu ? ' open' : ''}`}
          aria-expanded={menu}
          aria-controls="menu"
          aria-label={menu ? 'Close menu' : 'Open menu'}
          onClick={() => setMenu((m) => !m)}
        >
          <i /><i />
        </button>
      </header>

      <div id="menu" className={`menu${menu ? ' open' : ''}`}>
        <nav aria-label="Mobile">
          <a href="#drop" onClick={go}>Drop</a>
          <a href="#manifesto" onClick={go}>Manifesto</a>
          <a href="#lookbook" onClick={go}>Lookbook</a>
        </nav>
        <div className="menu-social">
          <a href={`https://www.instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noopener noreferrer" className="label">Instagram</a>
          <a href={`https://www.tiktok.com/@${SOCIAL.tiktok}`} target="_blank" rel="noopener noreferrer" className="label">TikTok</a>
        </div>
      </div>

      <main id="top">
        <Hero onReady={onReady} />
        <Sections />
      </main>
      <Sound />
    </>
  )
}
