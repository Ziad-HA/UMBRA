import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Hero from './Hero.jsx'
import Sections from './Sections.jsx'
import Logo, { LogoMark } from './Logo.jsx'
import SiteFooter from './Footer.jsx'

// Inner pages load on demand so the home hero ships less JS up front.
const Pages = lazy(() => import('./Pages.jsx'))
import { SOCIAL } from './config.js'

function AppLink({ to, children, ...props }) {
  return <a href={to} data-route="true" {...props}>{children}</a>
}

/* Hyper Text: nav label scrambles then resolves left-to-right on
   hover/focus. Decorative only (aria-hidden; the link carries the
   real label), same character count so nothing shifts, and it
   never runs under prefers-reduced-motion. */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/—'
function HyperText({ text }) {
  const ref = useRef(null)
  const timer = useRef(0)
  const scramble = () => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    window.clearInterval(timer.current)
    let frame = 0
    const total = Math.max(10, text.length * 3)
    timer.current = window.setInterval(() => {
      frame += 1
      const solved = Math.floor((frame / total) * text.length)
      el.textContent = text.split('').map((ch, i) =>
        ch === ' ' || i < solved ? ch : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
      ).join('')
      if (frame >= total) { window.clearInterval(timer.current); el.textContent = text }
    }, 28)
  }
  const reset = () => { window.clearInterval(timer.current); if (ref.current) ref.current.textContent = text }
  // Listen on the parent link so keyboard focus scrambles too.
  useEffect(() => {
    const link = ref.current?.closest('a')
    if (!link) return undefined
    link.addEventListener('mouseenter', scramble)
    link.addEventListener('mouseleave', reset)
    link.addEventListener('focus', scramble)
    link.addEventListener('blur', reset)
    return () => {
      window.clearInterval(timer.current)
      link.removeEventListener('mouseenter', scramble)
      link.removeEventListener('mouseleave', reset)
      link.removeEventListener('focus', scramble)
      link.removeEventListener('blur', reset)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return <span ref={ref} className="hyper-text" aria-hidden="true">{text}</span>
}

function readSavedSlugs() {
  try { const value = JSON.parse(localStorage.getItem('umbra-wishlist') || '[]'); return Array.isArray(value) ? [...new Set(value.filter(v => typeof v === 'string'))] : [] } catch { return [] }
}

function readRecentSlugs() {
  try { const value = JSON.parse(localStorage.getItem('umbra-recent') || '[]'); return Array.isArray(value) ? [...new Set(value.filter(v => typeof v === 'string'))].slice(0, 4) : [] } catch { return [] }
}

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('umbra-cart') || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter(item =>
      item && typeof item.key === 'string' &&
      typeof item.slug === 'string' &&
      typeof item.name === 'string' &&
      typeof item.price === 'string' &&
      typeof item.size === 'string' &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99
    )
  } catch { return [] }
}

export default function App() {
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const [menu, setMenu] = useState(false)
  const [path, setPath] = useState(window.location.pathname)
  const [cart, setCart] = useState(readCart)
  const [wishlist, setWishlist] = useState(readSavedSlugs)
  const [recentSlugs, setRecentSlugs] = useState(readRecentSlugs)
  const [cartOpen, setCartOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    try { localStorage.setItem('umbra-wishlist', JSON.stringify(wishlist)) } catch {}
  }, [wishlist])

  useEffect(() => {
    try { localStorage.setItem('umbra-cart', JSON.stringify(cart)) } catch {}
  }, [cart])

  useEffect(() => {
    try { localStorage.setItem('umbra-recent', JSON.stringify(recentSlugs.slice(0, 4))) } catch {}
  }, [recentSlugs])

  useEffect(() => {
    let current = false
    const onScroll = () => { const next = window.scrollY > 24; if (next !== current) { current = next; setScrolled(next) } }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const match = path.match(/^\/product\/([^/]+)/)
    if (match) setRecentSlugs(current => [match[1], ...current.filter(slug => slug !== match[1])].slice(0, 4))
    const titles = { '/': 'UMBRA — Streetwear cut from the dark', '/shop': 'Shop the Drop — UMBRA', '/cart': 'Shopping Bag — UMBRA', '/wishlist': 'Wishlist — UMBRA', '/about': 'Our Story — UMBRA', '/lookbook': 'Lookbook — UMBRA', '/checkout': 'Demo Checkout — UMBRA' }
    document.title = titles[path] || (match ? match[1].replaceAll('-', ' ') + ' — UMBRA' : 'Page not found — UMBRA')
  }, [path])

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])
  const addToCart = useCallback((product, size) => {
    if (!size) return
    setCart(current => {
      const key = product.slug + ':' + size
      const existing = current.find(item => item.key === key)
      return existing
        ? current.map(item => item.key === key ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item)
        : [...current, { key, slug: product.slug, name: product.name, note: product.note, price: product.price, size, quantity: 1 }]
    })
    setCartOpen(true)
  }, [])
  const updateQuantity = useCallback((key, quantity) => {
    setCart(current => quantity < 1 ? current.filter(item => item.key !== key) : current.map(item => item.key === key ? { ...item, quantity } : item))
  }, [])
  const removeFromCart = useCallback(key => setCart(current => current.filter(item => item.key !== key)), [])
  const clearCart = useCallback(() => setCart([]), [])
  const toggleWishlist = useCallback((slug, name) => {
    const saved = wishlist.includes(slug)
    setToast(saved ? `${name || 'Piece'} removed from your wishlist` : `${name || 'Piece'} added to your wishlist`)
    setWishlist(current => saved ? current.filter(item => item !== slug) : [...current, slug])
  }, [wishlist])

  const navigate = useCallback(to => {
    if (!to) return
    if (to !== window.location.pathname) window.history.pushState({}, '', to)
    setPath(to)
    setMenu(false)
    window.scrollTo(0, 0)
    requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }))
  }, [])

  useEffect(() => {
    const pop = () => { setPath(window.location.pathname); setMenu(false); window.scrollTo(0, 0) }
    const click = e => {
      const a = e.target.closest('a[data-route="true"]')
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      navigate(a.getAttribute('href'))
    }
    window.addEventListener('popstate', pop)
    document.addEventListener('click', click)
    return () => { window.removeEventListener('popstate', pop); document.removeEventListener('click', click) }
  }, [navigate])

  // Hard fallback: the loader must never outlive a hung hero preload.
  useEffect(() => {
    const t = setTimeout(() => setDone(true), 9000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (pct >= 1) {
      const t = setTimeout(() => { setDone(true); ScrollTrigger.refresh() }, 450)
      return () => clearTimeout(t)
    }
  }, [pct])

  useEffect(() => {
    if (!cartOpen) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const key = e => { if (e.key === 'Escape') setCartOpen(false) }
    document.addEventListener('keydown', key)
    return () => { document.body.style.overflow = old; document.removeEventListener('keydown', key) }
  }, [cartOpen])

  useEffect(() => {
    if (!menu) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const key = e => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', key)
    return () => { document.body.style.overflow = old; document.removeEventListener('keydown', key) }
  }, [menu])


  useEffect(() => {
    if (!cartOpen && !menu) return
    const root = document.querySelector(cartOpen ? '.cart-drawer' : '.menu')
    const opener = document.activeElement
    const focusables = () => [...root.querySelectorAll('button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])')]
    focusables()[0]?.focus()
    const onKey = e => {
      if (e.key !== 'Tab') return
      const f = focusables(); if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); opener?.focus?.() }
  }, [cartOpen, menu])

  const home = path === '/'
  const links = [['/shop', 'Shop'], ['/lookbook', 'Lookbook'], ['/about', 'About']]
  const pageProps = { path, navigate, cart, addToCart, updateQuantity, removeFromCart, clearCart, wishlist, toggleWishlist, recentSlugs }

  return <>
    <a className="skip" href="#main-content">Skip to content</a>
    {home && <div className={'loader' + (done ? ' done' : '')} role="status" aria-live="polite"><div className="loader-inner"><LogoMark className="loader-mark" /><div className="loader-word">UMBRA</div><div className="loader-bar"><i style={{ transform: 'scaleX(' + pct + ')' }} /></div><div className="loader-pct label" aria-hidden="true">{Math.round(pct * 100)}%</div><span className="sr-only">Loading UMBRA</span></div></div>}
    <header className={'nav' + (scrolled ? ' is-scrolled' : '')}>
      <AppLink to="/" className="nav-logo" aria-label="UMBRA home"><Logo /></AppLink>
      <nav className="nav-links" aria-label="Primary">{links.map(([to, label]) => <AppLink key={to} to={to} aria-label={label} aria-current={path === to ? 'page' : undefined}><HyperText text={label} /></AppLink>)}</nav>
      <div className="nav-actions">
        <AppLink to="/wishlist" className="nav-wishlist" aria-current={path === '/wishlist' ? 'page' : undefined} aria-label={'Wishlist, ' + wishlist.length + ' items'}><span className="nav-action-label"><HyperText text="Wishlist" /></span> <span className={'nav-badge' + (wishlist.length ? ' has-items' : '')}>{wishlist.length}</span></AppLink>
        <AppLink to="/shop" className="nav-shop" aria-label="Shop the drop"><HyperText text="Shop the drop" /> <span aria-hidden="true">↗</span></AppLink>
        <AppLink to="/cart" className="nav-cart" aria-label={'Shopping bag, ' + cartCount + ' items'} onClick={e => { e.preventDefault(); setCartOpen(true) }}><span className="nav-action-label"><HyperText text="Bag" /></span> <span className={'nav-badge' + (cartCount ? ' has-items' : '')}>{cartCount}</span></AppLink>
      </div>
      <button type="button" className={'nav-burger' + (menu ? ' open' : '')} aria-expanded={menu} aria-controls="site-menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(v => !v)}><i /><i /></button>
    </header>
    <div id="site-menu" className={'menu' + (menu ? ' open' : '')} aria-hidden={!menu} inert={!menu}>
      <p className="menu-eyebrow label">UMBRA — Season 01 / Alexandria</p>
      <nav aria-label="Mobile navigation">
        {[['/', 'Home'], ...links, ['/wishlist', 'Wishlist'], ['/cart', 'Shopping bag']].map(([to, label], i) => (
          <AppLink key={to} to={to} aria-label={label} aria-current={path === to ? 'page' : undefined} onClick={() => setMenu(false)}>
            <span className="menu-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="menu-label"><HyperText text={label} /></span>
            {to === '/wishlist' && <span className={'nav-badge' + (wishlist.length ? ' has-items' : '')}>{wishlist.length}</span>}
            {to === '/cart' && <span className={'nav-badge' + (cartCount ? ' has-items' : '')}>{cartCount}</span>}
            <span className="menu-arrow" aria-hidden="true">↗</span>
          </AppLink>
        ))}
      </nav>
      {(SOCIAL.instagram || SOCIAL.tiktok) && <div className="menu-social">{SOCIAL.instagram && <a href={'https://instagram.com/' + SOCIAL.instagram} target="_blank" rel="noreferrer">Instagram ↗</a>}{SOCIAL.tiktok && <a href={'https://tiktok.com/@' + SOCIAL.tiktok} target="_blank" rel="noreferrer">TikTok ↗</a>}</div>}
    </div>
    <main id="main-content" key={path} tabIndex={-1}>{home ? <><Hero onReady={setPct} /><Sections addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} /></> : <Suspense fallback={<div className="inner-page page-loading" role="status"><p className="label">Loading…</p></div>}><Pages {...pageProps} /></Suspense>}</main>
    <SiteFooter />
    <div className={'cart-drawer-backdrop' + (cartOpen ? ' is-open' : '')} onClick={() => setCartOpen(false)} aria-hidden={!cartOpen} />
    <aside className={'cart-drawer' + (cartOpen ? ' is-open' : '')} role="dialog" aria-modal="true" aria-label="Shopping bag" aria-hidden={!cartOpen} inert={!cartOpen}>
      <div className="cart-drawer-head"><div><p className="label">UMBRA / Your selection</p><h2>Shopping bag <span>{cartCount}</span></h2></div><button type="button" className="drawer-close" onClick={() => setCartOpen(false)} aria-label="Close shopping bag">×</button></div>
      {!cart.length ? <div className="drawer-empty"><p className="label">Your bag is empty.</p><button type="button" className="text-link" onClick={() => { setCartOpen(false); navigate('/shop') }}>Explore the drop ↗</button></div> : <><div className="cart-drawer-items">{cart.map(item => <article className="drawer-item" key={item.key}><div><strong>{item.name}</strong><p>{item.size} / {item.price}</p><div className="drawer-qty"><button type="button" aria-label={'Decrease '+item.name} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.key,item.quantity-1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={'Increase '+item.name} disabled={item.quantity >= 99} onClick={() => updateQuantity(item.key,item.quantity+1)}>＋</button><button type="button" className="drawer-remove" onClick={() => removeFromCart(item.key)}>Remove</button></div></div><b>{'EGP ' + ((Number(String(item.price).replace(/[^0-9]/g,''))||0)*item.quantity).toLocaleString('en-US')}</b></article>)}</div><div className="cart-drawer-foot"><p><span>Subtotal</span><strong>EGP {cart.reduce((sum,item)=>sum+(Number(String(item.price).replace(/[^0-9]/g,''))||0)*item.quantity,0).toLocaleString('en-US')}</strong></p><button type="button" className="solid-btn" onClick={() => { setCartOpen(false); navigate('/cart') }}>View bag & checkout ↗</button></div></>}
    </aside>
    <div className={'site-toast' + (toast ? ' is-visible' : '')} role="status" aria-live="polite">{toast}</div>
  </>
}
