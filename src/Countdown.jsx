/* Season 01 is live: the drop sits at totality, ringed by its corona. */
export default function Countdown() {
  return <p className="countdown-live label">
    <span className="totality-disc" aria-hidden="true"><i /></span>
    <span><span className="live-dot" aria-hidden="true" /> Totality — Season 01 available now</span>
  </p>
}
