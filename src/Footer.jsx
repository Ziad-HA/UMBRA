import { useState } from 'react'
import { SOCIAL } from './config.js'
import Logo from './Logo.jsx'

function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  return <form className="newsletter-form" onSubmit={event => { event.preventDefault(); if (email.trim()) setSubmitted(true) }}>
    <label htmlFor="newsletter-email">{submitted ? 'You are on the list.' : 'Get the next drop note.'}</label>
    {!submitted && <><input id="newsletter-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Your email address" required autoComplete="email" aria-describedby="newsletter-note"/><button type="submit" aria-label="Join newsletter">Join ↗</button></>}
    {submitted ? <p role="status" id="newsletter-note">Demo signup only — no email was stored or sent.</p> : <p id="newsletter-note">One note per drop. Demo form — nothing is stored.</p>}
  </form>
}
export default function SiteFooter() {
  return <footer className="site-footer phase-totality">
    <p className="phase-head label footer-phase"><span className="eclipse-disc" style={{ '--shadow-x': '0%' }} aria-hidden="true"><i /></span> Phase 04 — Totality</p>
      <div className="footer-top">
      <div className="footer-brand"><a className="footer-logo" href="/" data-route="true" aria-label="UMBRA home"><Logo /></a><a className="footer-word display" href="/" data-route="true" aria-hidden="true" tabIndex={-1}>UMBRA</a><p className="footer-tagline">Streetwear for after midnight.</p></div>
      <div className="footer-column"><p className="label">Explore</p><a href="/shop" data-route="true">Shop all pieces ↗</a><a href="/lookbook" data-route="true">Lookbook ↗</a><a href="/about" data-route="true">Our story ↗</a></div>
      <div className="footer-column"><p className="label">Help</p><a href="/cart" data-route="true">Shopping bag ↗</a><a href="/checkout" data-route="true">Checkout ↗</a>{SOCIAL.instagram && <a href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Contact us ↗</a>}</div>
      <div className="footer-column"><p className="label">The drop note</p>{SOCIAL.instagram && <a href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Instagram ↗</a>}{SOCIAL.tiktok && <a href={`https://tiktok.com/@${SOCIAL.tiktok}`} target="_blank" rel="noreferrer">TikTok ↗</a>}<NewsletterSignup /></div>
    </div>
    <div className="footer-bottom label"><span>© {new Date().getFullYear()} UMBRA</span><span>Made for the hours that belong to you.</span><button type="button" className="footer-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>Back to top ↑</button></div>
  </footer>
}
