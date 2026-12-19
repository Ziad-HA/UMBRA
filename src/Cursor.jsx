import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/* A soft ring that trails the mouse and grows over links and buttons.
   Fine pointers only; the real cursor stays visible. */
export default function Cursor() {
  const ring = useRef(null)

  useGSAP(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return
    const el = ring.current
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 })
    const qx = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' })
    const qy = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })

    const move = (e) => {
      qx(e.clientX)
      qy(e.clientY)
      el.style.opacity = 1
    }
    const over = (e) => el.classList.toggle('is-link', !!e.target.closest('a, button, [role="button"]'))
    const leave = () => { el.style.opacity = 0 }

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  })

  return <div className="cursor" ref={ring} aria-hidden="true" />
}
