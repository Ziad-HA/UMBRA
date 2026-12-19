import { useEffect, useState } from 'react'

/* Optional ambient drone, generated in the browser (no audio files).
   Off by default; it only starts after the visitor taps the button.
   It deepens and brightens slightly as you scroll through the hero. */
export default function Sound() {
  const [on, setOn] = useState(false)
  const [inHero, setInHero] = useState(true)

  // The button only shows over the hero (or while sound is on) so it never covers products.
  useEffect(() => {
    const check = () => setInHero(window.scrollY < window.innerHeight * 5.2)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])

  useEffect(() => {
    if (!on) return
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    ctx.resume?.()

    const master = ctx.createGain()
    master.gain.value = 0
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 180
    lp.Q.value = 4
    lp.connect(master)
    master.connect(ctx.destination)

    const oscs = [
      ['sawtooth', 55, 0.3],
      ['sawtooth', 55.45, 0.3],
      ['sine', 82.5, 0.5],
    ].map(([type, freq, gain]) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = type
      o.frequency.value = freq
      g.gain.value = gain
      o.connect(g)
      g.connect(lp)
      o.start()
      return o
    })

    const update = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 5)))
      lp.frequency.setTargetAtTime(160 + p * 520, ctx.currentTime, 0.3)
      master.gain.setTargetAtTime(0.05 + 0.07 * p, ctx.currentTime, 0.5)
    }
    update()
    const onVis = () => (document.hidden ? ctx.suspend() : ctx.resume())
    window.addEventListener('scroll', update, { passive: true })
    document.addEventListener('visibilitychange', onVis)

    return () => {
      window.removeEventListener('scroll', update)
      document.removeEventListener('visibilitychange', onVis)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
      setTimeout(() => {
        oscs.forEach((o) => o.stop())
        ctx.close()
      }, 500)
    }
  }, [on])

  return (
    <button
      type="button"
      className={`sound-btn${on || inHero ? '' : ' hide'}`}
      aria-pressed={on}
      aria-label={on ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      onClick={() => setOn((v) => !v)}
    >
      <span className={`eq${on ? ' on' : ''}`} aria-hidden="true"><i /><i /><i /></span>
      <span className="label">Sound {on ? 'on' : 'off'}</span>
    </button>
  )
}
