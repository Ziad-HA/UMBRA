import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { LogoMark } from './Logo.jsx'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const HEAD_FRAMES = 12 // frames needed before the page unlocks
const CONCURRENCY = 6

const loadImage = (url) =>
  new Promise((res) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => res(img)
    img.onerror = () => res(null)
    img.src = url
  })

const getManifest = async (dir) => {
  try {
    const r = await fetch(`${dir}/manifest.json`, {
      cache: 'no-cache',
      signal: AbortSignal.timeout(4000),
    })
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
      const m = await r.json()
      return m && m.count ? m : null
    }
  } catch { /* no frames yet */ }
  return null
}

/* Draw an image "cover"-fit into the canvas. */
function drawCover(ctx, img, w, h) {
  const ir = img.width / img.height
  const cr = w / h
  let dw, dh
  if (ir > cr) { dh = h; dw = h * ir } else { dw = w; dh = w / ir }
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

/* Placeholder shown until the real Higgsfield frames are dropped into /public/frames. */
function drawPlaceholder(ctx, w, h, p) {
  const g = ctx.createRadialGradient(w / 2, h * (0.55 - p * 0.1), 0, w / 2, h / 2, Math.max(w, h) * 0.7)
  g.addColorStop(0, '#1c1c1c')
  g.addColorStop(1, '#050505')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = `rgba(236,233,228,${0.06 + p * 0.08})`
  ctx.font = `800 ${Math.min(w, h) * (0.3 + p * 0.1)}px 'Inter Tight Variable', sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('UMBRA', w / 2, h / 2)
}

export default function Hero({ onReady }) {
  const root = useRef(null)
  const canvas = useRef(null)
  const bar = useRef(null)
  const frames = useRef([]) // sparse while loading; null = not loaded yet
  const redraw = useRef(null)
  const [total, setTotal] = useState(0) // 0 = placeholder mode
  const [loaded, setLoaded] = useState(false)

  /* 1. Progressive preload: a short head unlocks the page, the rest streams in behind it. */
  useEffect(() => {
    let cancelled = false
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData = Boolean(navigator.connection?.saveData)
    const small = window.innerWidth < 760 || saveData

    const run = async () => {
      // Phones prefer the lighter /frames-m set; fall back to every 2nd desktop frame.
      let dir = '/frames'
      let step = 1
      let manifest = small ? await getManifest('/frames-m') : null
      if (manifest) dir = '/frames-m'
      else {
        manifest = await getManifest('/frames')
        if (small) step = 2
      }
      if (!manifest) {
        if (!cancelled) { onReady(1, true); setLoaded(true) }
        return
      }

      const nums = []
      for (let i = 1; i <= manifest.count; i += step) nums.push(i)
      const n = nums.length
      const list = new Array(n).fill(null)
      frames.current = list
      const url = (k) => `${dir}/f_${String(nums[k]).padStart(4, '0')}.webp`

      // Order: the head, then a coarse pass across the whole clip, then the rest.
      const head = Array.from({ length: Math.min(HEAD_FRAMES, n) }, (_, k) => k)
      const seen = new Set(head)
      const coarse = []
      for (let k = 0; k < n; k += 4) if (!seen.has(k)) { coarse.push(k); seen.add(k) }
      const rest = []
      for (let k = 0; k < n; k++) if (!seen.has(k)) rest.push(k)

      if (reduced) {
        const mid = Math.floor(n / 2)
        list[mid] = await loadImage(url(mid))
        if (cancelled) return
        setTotal(n)
        onReady(1, false)
        setLoaded(true)
        return
      }

      let done = 0
      let unlocked = false
      const headLoad = Promise.all(
        head.map(async (k) => {
          list[k] = await loadImage(url(k))
          done++
          if (!cancelled && !unlocked) onReady(done / head.length, false)
          if (unlocked) redraw.current?.()
        }),
      )
      // Never trap the visitor on the loader: if the head frames hang
      // (slow network, stalled request), unlock after 6s and let the
      // frames that do arrive fill in behind the page.
      await Promise.race([
        headLoad,
        new Promise((res) => setTimeout(res, 6000)),
      ])
      if (cancelled) return
      unlocked = true
      setTotal(n)
      onReady(1, false)
      setLoaded(true)

      // Data Saver: the head frames are enough. Do not stream the
      // remaining sequence in the background.
      if (saveData) return

      // Stream the remainder in the background.
      const queue = [...coarse, ...rest]
      let cursor = 0
      let sinceDraw = 0
      const worker = async () => {
        while (!cancelled && cursor < queue.length) {
          const k = queue[cursor++]
          list[k] = await loadImage(url(k))
          if (++sinceDraw >= 8) { sinceDraw = 0; redraw.current?.() }
        }
      }
      await Promise.all(Array.from({ length: CONCURRENCY }, worker))
      redraw.current?.()
    }
    run()
    return () => { cancelled = true }
  }, [onReady])

  /* 2. Build the scroll-scrubbed timeline once the head is ready. */
  useGSAP(
    () => {
      if (!loaded) return
      const cv = canvas.current
      const ctx = cv.getContext('2d')
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const state = { f: 0, p: 0 }

      // Nearest loaded frame, so scrubbing ahead of the stream never shows a hole.
      const pick = (i) => {
        const L = frames.current
        for (let d = 0; d < L.length; d++) {
          if (L[i - d]) return L[i - d]
          if (L[i + d]) return L[i + d]
        }
        return null
      }
      const render = () => {
        const w = cv.width, h = cv.height
        ctx.clearRect(0, 0, w, h)
        const L = frames.current
        if (!L.length) return drawPlaceholder(ctx, w, h, state.p)
        // Crossfade between neighbouring frames so scrubbing feels like
        // continuous motion instead of stepping through stills.
        const exact = Math.min(L.length - 1, Math.max(0, state.f))
        const lo = Math.floor(exact)
        const frac = exact - lo
        // Frames are very dark (mean ~8-27/255); lift them so the hoodie
        // reads clearly against the black stage throughout the scrub.
        ctx.filter = 'brightness(1.6) contrast(1.06)'
        const a = pick(lo)
        if (a) drawCover(ctx, a, w, h)
        if (frac > 0.01 && lo < L.length - 1) {
          const b = L[lo + 1] || pick(lo + 1)
          if (b && b !== a) {
            ctx.globalAlpha = frac
            drawCover(ctx, b, w, h)
            ctx.globalAlpha = 1
          }
        }
        ctx.filter = 'none'
      }
      redraw.current = render
      const size = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
        cv.width = Math.round(cv.clientWidth * dpr)
        cv.height = Math.round(cv.clientHeight * dpr)
        render()
      }
      size()
      let lastW = cv.clientWidth, lastH = cv.clientHeight, raf = 0
      const onResize = () => {
        if (raf) return
        raf = requestAnimationFrame(() => {
          raf = 0
          const w = cv.clientWidth, h = cv.clientHeight
          // Ignore height-only jitter (mobile URL bar) so the canvas
          // does not resize/redraw mid-scrub.
          if (w === lastW && Math.abs(h - lastH) < 120) return
          lastW = w; lastH = h; size()
        })
      }
      window.addEventListener('resize', onResize)
      const cleanup = () => {
        window.removeEventListener('resize', onResize)
        cancelAnimationFrame(raf)
        redraw.current = null
      }

      if (reduced) {
        gsap.set('.hero-cap', { opacity: 1, position: 'relative', top: 'auto', transform: 'none' })
        return cleanup
      }

      // Centre the middle captions with yPercent so y can be animated freely.
      gsap.set('.hero-cap.a, .hero-cap.c', { yPercent: -50, y: 0 })

      // Subtle mouse parallax (desktop pointers only).
      let offMove = () => {}
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        gsap.set(cv, { scale: 1.05 })
        const qx = gsap.quickTo(cv, 'x', { duration: 1.2, ease: 'power3' })
        const qy = gsap.quickTo(cv, 'y', { duration: 1.2, ease: 'power3' })
        const move = (e) => {
          qx((e.clientX / window.innerWidth - 0.5) * -26)
          qy((e.clientY / window.innerHeight - 0.5) * -18)
        }
        window.addEventListener('pointermove', move, { passive: true })
        offMove = () => window.removeEventListener('pointermove', move)
      }

      const last = Math.max(1, frames.current.length - 1)

      // No GSAP pin: the hero is CSS-sticky inside a tall wrapper, so it
      // can never scroll away and leave an empty spacer behind. Scrolling
      // through the wrapper (380% desktop / 260% mobile of travel) scrubs
      // the frame sequence.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current.parentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      })

      // The video itself: frame index driven by scroll.
      tl.to(state, { f: last, p: 1, duration: 10, onUpdate: render }, 0)
      tl.to(bar.current, { scaleX: 1, duration: 10 }, 0)
      tl.to('.hero-intro', { opacity: 0, duration: 0.6 }, 0)

      // Long cinematic scrub: the 3D rotation unfolds slowly over the full
      // pin distance. Captions are spread across the whole timeline and
      // overlap on the way in/out, so the hero never sits empty while the
      // frames turn: a 0-3.4, b 3.0-7.0, c 6.8-10.
      tl.to('.hero-cap.a', { autoAlpha: 0, y: -40, duration: 0.8, ease: 'power3.in' }, 2.6)
      const cap = (sel, at, hold) => {
        tl.fromTo(sel, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, at)
        tl.to(sel, { autoAlpha: 0, y: -40, duration: 0.8, ease: 'power3.in' }, at + hold)
      }
      cap('.hero-cap.b', 3.0, 3.2)
      tl.fromTo('.hero-cap.c', { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power3.out' }, 6.8)

      render()
      ScrollTrigger.refresh()

      return () => { offMove(); cleanup() }
    },
    { scope: root, dependencies: [loaded, total] },
  )

  return (
    <div className="hero-scroll">
    <section className="hero" ref={root} aria-label="UMBRA introduction">
      <canvas ref={canvas} role="img" aria-label="A black UMBRA hoodie turning in the dark" />
      <div className="hero-vignette" />

      <div className="hero-cap a">
        <LogoMark className="hero-mark" />
        <p className="label">Season 01 — Cut from the dark</p>
        <h1 className="display">Umbra</h1>
        <p className="hero-sub">Streetwear for after midnight.</p>
      </div>
      <div className="hero-cap b">
        <h2 className="display">Heavy.<br />Quiet.<br />Yours.</h2>
        <p>Oversized silhouettes, dense fabric, nothing loud. Made to be worn at night and remembered by day.</p>
      </div>
      <div className="hero-cap c">
        <h2 className="display">Drop 01<br />preview</h2>
        <p className="label" style={{ color: 'var(--bronze-lt)' }}>Portfolio concept / Season 01</p>
        <div className="hero-cta">
          <a className="solid-btn" href="/shop" data-route="true">Shop the drop <span>↗</span></a>
          <a className="ghost-btn" href="/lookbook" data-route="true">Lookbook</a>
        </div>
      </div>

      <div className="hero-side" aria-hidden="true"><span>UMBRA — Season 01</span><span>Alexandria / After midnight</span></div>
      <div className="hero-intro">
        <span className="label">Scroll</span>
        <span className="scroll-line" />
      </div>
      <div className="hero-progress"><i ref={bar} /></div>
    </section>
    </div>
  )
}
