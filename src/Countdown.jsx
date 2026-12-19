import { useEffect, useState } from 'react'

const pad = (n) => String(n).padStart(2, '0')

export default function Countdown({ to }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let t
    const start = () => { t = setInterval(() => setNow(Date.now()), 1000) }
    const stop = () => clearInterval(t)
    const onVis = () => { stop(); if (!document.hidden) { setNow(Date.now()); start() } }
    start()
    document.addEventListener('visibilitychange', onVis)
    return () => { stop(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  const ms = new Date(to).getTime() - now
  if (Number.isNaN(ms) || ms <= 0) {
    return <p className="countdown-live label">Drop 01 is live — order now</p>
  }

  const s = Math.floor(ms / 1000)
  const cells = [
    ['Days', Math.floor(s / 86400)],
    ['Hours', Math.floor((s % 86400) / 3600)],
    ['Min', Math.floor((s % 3600) / 60)],
    ['Sec', s % 60],
  ]

  return (
    <div className="countdown" role="timer" aria-label="Time until Drop 01">
      <span className="label countdown-title">Drop 01 opens in</span>
      <span className="sr-only">Drop 01 opens in {cells[0][1]} days and {cells[1][1]} hours.</span><div className="countdown-cells" aria-hidden="true">
        {cells.map(([name, v]) => (
          <div className="cd" key={name}>
            <b>{pad(v)}</b>
            <span className="label">{name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
