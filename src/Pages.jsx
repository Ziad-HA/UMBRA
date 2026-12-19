import { useEffect, useState } from 'react'
import Countdown from './Countdown.jsx'
import { DROP_DATE, SOCIAL } from './config.js'
import Logo, { LogoMark } from './Logo.jsx'

const SHAPES = {
  hoodie: 'M34 24 Q35 7 50 6 Q65 7 66 24 L88 44 L92 78 L82 80 L74 56 L72 91 L28 91 L26 56 L18 80 L8 78 L12 44 Z',
  tee: 'M32 14 Q50 24 68 14 L90 28 L80 44 L72 38 L72 88 L28 88 L28 38 L20 44 L10 28 Z',
  pants: 'M30 8 H70 L74 92 H54 L50 40 L46 92 H26 Z',
  cap: 'M14 62 Q14 30 50 30 Q86 30 86 62 L97 66 Q97 72 86 70 L14 70 Q3 72 3 66 Z',
}
const PRODUCTS = [
  { slug: 'umbra-heavy-hoodie', name: 'Umbra Heavy Hoodie', note: 'Black / 480 gsm', price: 'EGP 1,650', shape: 'hoodie', tag: 'New', category: 'Hoodies', sizes: ['S','M','L','XL'] },
  { slug: 'void-tee', name: 'Void Tee', note: 'Black / oversized', price: 'EGP 790', shape: 'tee', tag: 'New', category: 'Tees', sizes: ['S','M','L','XL'] },
  { slug: 'shade-cargo', name: 'Shade Cargo', note: 'Washed black', price: 'EGP 1,450', shape: 'pants', category: 'Pants', sizes: ['S','M','L','XL'] },
  { slug: 'eclipse-zip-hoodie', name: 'Eclipse Zip Hoodie', note: 'Charcoal / boxy', price: 'EGP 1,850', shape: 'hoodie', category: 'Hoodies', sizes: ['S','M','L','XL'] },
  { slug: 'night-cap', name: 'Night Cap', note: 'Black / one size', price: 'EGP 450', shape: 'cap', category: 'Caps', sizes: ['One size'] },
  { slug: 'dusk-longsleeve', name: 'Dusk Longsleeve', note: 'Off-black / heavy', price: 'EGP 950', shape: 'tee', category: 'Tees', sizes: ['S','M','L','XL'] },
]
const CATEGORIES = ['All', 'Hoodies', 'Tees', 'Pants', 'Caps']

function Garment({ shape }) {
  return <svg className="garment-art" viewBox="0 0 100 100" fill="#0a0a0a" stroke="rgba(236,233,228,.58)" strokeWidth=".8" strokeLinejoin="round" aria-hidden="true">
    <path d={SHAPES[shape]} />
    {shape === 'hoodie' && <path d="M38 24 Q50 44 62 24 M45 36 V50 M55 36 V50 M36 68 H64 L67 82 H33 Z M28 84 H72" fill="none" />}
    {shape === 'tee' && <path d="M40 18 Q50 26 60 18 M28 80 H72" fill="none" />}
    {shape === 'pants' && <path d="M30 16 H70 M38 30 L44 44 M62 30 L56 44 M27 84 H45 M55 84 H73" fill="none" />}
    {shape === 'cap' && <path d="M50 30 V62 M32 36 Q38 52 36 62 M68 36 Q62 52 64 62" fill="none" />}
  </svg>
}
function ProductCard({ product, navigate, wishlist = [], toggleWishlist, onQuickView }) {
  const saved = wishlist.includes(product.slug)
  return <article className="store-card">
    <button type="button" className={'wishlist-toggle' + (saved ? ' is-saved' : '')} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={saved} onClick={() => toggleWishlist?.(product.slug)}>{saved ? '♥' : '♡'}</button>
    <a href={`/product/${product.slug}`} data-route="true" className="store-card-link" onClick={(e) => { e.preventDefault(); navigate(`/product/${product.slug}`) }}>
      <div className="store-card-media"><span className="label store-card-index">{product.tag || product.category}</span><Garment shape={product.shape} /><span className="store-card-cta">View piece <b>↗</b></span></div>
      <div className="store-card-meta"><div><h3>{product.name}</h3><p>{product.note}</p></div><strong>{product.price}</strong></div>
    </a>
    {onQuickView && <button type="button" className="quick-view-button" aria-haspopup="dialog" aria-label={`Quick view ${product.name}`} onClick={() => onQuickView(product)}>Quick view ↗</button>}
  </article>
}
function PageHead({ eyebrow, title, copy }) {
  return <header className="page-head"><p className="label">{eyebrow}</p><h1 className="display">{title}</h1>{copy && <p className="page-intro">{copy}</p>}</header>
}
function Shop({ navigate, wishlist, toggleWishlist, addToCart, recentSlugs = [] }) {
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [quickProduct, setQuickProduct] = useState(null)
  const [quickSize, setQuickSize] = useState('')
  useEffect(() => {
    if (!quickProduct) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = event => { if (event.key === 'Escape') setQuickProduct(null) }
    document.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKeyDown) }
  }, [quickProduct])
  const filtered = PRODUCTS.filter(p => category === 'All' || p.category === category)
  const items = [...filtered].sort((a, b) => sort === 'price-low' ? priceValue(a.price) - priceValue(b.price) : sort === 'price-high' ? priceValue(b.price) - priceValue(a.price) : sort === 'name' ? a.name.localeCompare(b.name) : 0)
  const cardProps = { navigate, wishlist, toggleWishlist, onQuickView: product => { setQuickProduct(product); setQuickSize('') } }
  return <div className="inner-page shop-page">
    <PageHead eyebrow="Season 01 / The collection" title={<>The<br/><em>Drop.</em></>} copy="Uniforms for the hours that belong to you. Explore the first UMBRA collection." />
    <div className="shop-toolbar"><Countdown to={DROP_DATE} /><div className="filters" aria-label="Filter products">{CATEGORIES.map(c => <button key={c} type="button" className={category === c ? 'active' : ''} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}</div></div>
    <div className="shop-results-bar"><p className="label results-count">{String(items.length).padStart(2,'0')} pieces / {category}</p><label className="sort-control">Sort by <select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select></label></div>
    <div className="store-grid">{items.map(p => <ProductCard key={p.slug} product={p} {...cardProps} />)}</div>
    {recentSlugs.length > 0 && <section className="recently-viewed"><div className="section-head"><h2 className="display">Recently<br/>viewed.</h2></div><div className="store-grid">{recentSlugs.map(slug => PRODUCTS.find(product => product.slug === slug)).filter(Boolean).map(product => <ProductCard key={product.slug} product={product} {...cardProps}/>)}</div></section>}
    {quickProduct && <div className="quick-view-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setQuickProduct(null) }}><section className="quick-view" role="dialog" aria-modal="true" aria-labelledby="quick-view-title"><button type="button" className="drawer-close" aria-label="Close quick view" onClick={() => setQuickProduct(null)}>×</button><div className="quick-view-art"><Garment shape={quickProduct.shape}/></div><div className="quick-view-info"><p className="label">{quickProduct.category} / Season 01</p><h2 id="quick-view-title" className="display">{quickProduct.name}</h2><strong>{quickProduct.price}</strong><p>{quickProduct.note}</p><p className="label">Choose size</p><div className="product-sizes">{quickProduct.sizes.map(size => <button type="button" key={size} className={quickSize === size ? 'selected' : ''} aria-pressed={quickSize === size} onClick={() => setQuickSize(size)}>{size}</button>)}</div><button type="button" className="solid-btn" disabled={!quickSize} onClick={() => { addToCart(quickProduct, quickSize); setQuickProduct(null); setQuickSize('') }}>Add to bag ↗</button><button type="button" className="text-link" onClick={() => { navigate('/product/' + quickProduct.slug); setQuickProduct(null) }}>View full details</button></div></section></div>}
  </div>
}
function Product({ slug, navigate, addToCart, wishlist, toggleWishlist }) {
  const product = PRODUCTS.find(p => p.slug === slug)
  const [size, setSize] = useState('')
  const [added, setAdded] = useState(false)
  useEffect(() => { setSize(''); setAdded(false) }, [slug])
  if (!product) return <div className="inner-page not-found"><p className="label">404 / Piece not found</p><h1 className="display">Lost in<br/>the dark.</h1><button className="solid-btn" onClick={() => navigate('/shop')}>Back to shop ↗</button></div>
  const add = () => { if (!size) return; addToCart(product, size); setAdded(true) }
  return <div className="inner-page product-page">
    <p className="label product-crumb"><a href="/shop" data-route="true" onClick={(e)=>{e.preventDefault();navigate('/shop')}}>Shop</a> / {product.category} / {product.name}</p>
    <div className="product-layout">
      <div className="product-art-panel"><span className="label">UMBRA / 01</span><Garment shape={product.shape}/><span className="product-art-word display">UMBRA</span></div>
      <div className="product-details">
        <p className="label">{product.tag || 'Season 01'} / {product.category}</p><h1 className="display">{product.name}</h1><p className="product-price">{product.price}</p><p className="product-description">{product.note}. Designed for everyday rotation, built around a relaxed streetwear silhouette.</p>
        <div className="product-rule" />
        <button type="button" className={'product-save' + (wishlist.includes(product.slug) ? ' is-saved' : '')} aria-pressed={wishlist.includes(product.slug)} onClick={() => toggleWishlist(product.slug)}>{wishlist.includes(product.slug) ? '♥ In your wishlist' : '♡ Add to wishlist'}</button>
        <p className="label">Select size</p><div className="product-sizes">{product.sizes.map(s=><button type="button" key={s} className={size===s?'selected':''} aria-pressed={size===s} onClick={()=>{setSize(s);setAdded(false)}}>{s}</button>)}</div>
        {product.sizes.length > 1 &&         <details className="size-guide"><summary>Size guide <span>＋</span></summary><div className="size-guide-table"><table><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody><tr><td>S</td><td>56 cm</td><td>68 cm</td></tr><tr><td>M</td><td>59 cm</td><td>71 cm</td></tr><tr><td>L</td><td>62 cm</td><td>74 cm</td></tr><tr><td>XL</td><td>65 cm</td><td>77 cm</td></tr></tbody></table><p>Illustrative measurements for this portfolio demo. Final sizing may vary by product.</p></div></details>}
        <button type="button" className="solid-btn order-link" disabled={!size} onClick={add}>{!size ? 'Choose a size first' : added ? 'Added to bag ✓' : 'Add to bag'} <span>＋</span></button>
        <p className="label order-feedback" role="status">{added ? 'Added to your shopping bag.' : 'Choose your size, then add this piece to your bag.'}</p>
        <button type="button" className="text-link product-continue" onClick={()=>navigate('/cart')}>View shopping bag ↗</button>
        <div className="product-rule"/>
        <details className="product-accordion"><summary>Fit & details <span>＋</span></summary><p>Relaxed streetwear fit. Please confirm measurements and availability with us before ordering.</p></details>
        <details className="product-accordion"><summary>Shipping & returns <span>＋</span></summary><p>Shipping and exchange details will be confirmed directly when placing your order.</p></details>
      </div>
    </div>
    <section className="related-products"><div className="section-head"><h2 className="display">Keep<br/>exploring.</h2><a className="text-link" href="/shop" data-route="true" onClick={e=>{e.preventDefault();navigate('/shop')}}>Shop all ↗</a></div><div className="store-grid">{PRODUCTS.filter(p=>p.slug!==slug).slice(0,3).map(p=><ProductCard key={p.slug} product={p} navigate={navigate}/>)}</div></section>
  </div>
}

function priceValue(price) { return Number(String(price).replace(/[^0-9]/g, '')) || 0 }
function formatPrice(value) { return 'EGP ' + value.toLocaleString('en-US') }

function Cart({ cart, navigate, updateQuantity, removeFromCart }) {
  const subtotal = cart.reduce((sum, item) => sum + priceValue(item.price) * item.quantity, 0)
  return <div className="inner-page cart-page">
    <PageHead eyebrow="Your selection / UMBRA" title={<>Shopping<br/><em>Bag.</em></>} copy="Your pieces, collected in one place." />
    {!cart.length ? <div className="cart-empty"><p className="label">Nothing here yet</p><h2 className="display">The night<br/>is still yours.</h2><button className="solid-btn" onClick={()=>navigate('/shop')}>Explore the drop ↗</button></div> :
      <div className="cart-layout">
        <div className="cart-items">{cart.map(item=><article className="cart-item" key={item.key}>
          <div className="cart-item-art"><Garment shape={PRODUCTS.find(p=>p.slug===item.slug)?.shape || 'tee'}/></div>
          <div className="cart-item-info"><p className="label">{item.note}</p><h2>{item.name}</h2><p>Size: {item.size}</p><strong>{item.price}</strong>
            <div className="cart-item-controls"><button type="button" aria-label={'Decrease quantity of '+item.name} onClick={()=>updateQuantity(item.key,item.quantity-1)} disabled={item.quantity <= 1}>−</button><span>{item.quantity}</span><button type="button" aria-label={'Increase quantity of '+item.name} onClick={()=>updateQuantity(item.key,Math.min(99,item.quantity+1))} disabled={item.quantity >= 99}>＋</button><button type="button" className="remove-item" onClick={()=>removeFromCart(item.key)}>Remove</button></div>
          </div>
        </article>)}</div>
        <aside className="cart-summary"><p className="label">Order summary</p><div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><p className="cart-note">Shipping and final availability are confirmed at checkout.</p><button className="solid-btn" onClick={()=>navigate('/checkout')}>Continue to checkout <span>↗</span></button><button className="text-link" onClick={()=>navigate('/shop')}>Continue shopping</button></aside>
      </div>}
  </div>
}

function Checkout({ cart, navigate }) {
  const [confirmed, setConfirmed] = useState(false)
  const subtotal = cart.reduce((sum, item) => sum + priceValue(item.price) * item.quantity, 0)
  if (!cart.length) return <div className="inner-page not-found"><p className="label">Your bag is empty</p><h1 className="display">Nothing to<br/>check out.</h1><button className="solid-btn" onClick={() => navigate('/shop')}>Explore the drop ↗</button></div>
  return <div className="inner-page checkout-page">
    <PageHead eyebrow="Portfolio preview / UMBRA" title={<>Demo<br/><em>checkout.</em></>} copy="Try the checkout flow safely. This is a portfolio demo, so no personal or delivery details are collected."/>
    <div className="checkout-layout">
      <section className="checkout-form">
        <p className="label">01 / Test the experience</p>
        <p className="product-description">Review your selection, then simulate completing the order. Nothing will be sent, charged, or recorded as a real purchase.</p>
        <button className="solid-btn checkout-submit" type="button" onClick={() => setConfirmed(true)} disabled={confirmed}>{confirmed ? 'Demo completed ✓' : 'Simulate demo checkout'} <span>↗</span></button>
        <p className="label checkout-feedback" role="status">{confirmed ? 'Demo order complete. No real order or payment was created.' : 'Demo mode — no payment, external messages, or real orders.'}</p>
        {confirmed && <div className="cart-empty"><p className="label">Confirmation / Demo only</p><h2 className="display">Thank you<br/>for exploring.</h2><p className="cart-note">Reference: UMBRA-DEMO-001</p><button className="text-link" type="button" onClick={() => navigate('/shop')}>Continue exploring ↗</button></div>}
      </section>
      <aside className="checkout-summary"><p className="label">02 / Your selection</p>{cart.map(item=><div className="checkout-line" key={item.key}><span>{item.name} <small>{item.size} × {item.quantity}</small></span><strong>{formatPrice(priceValue(item.price)*item.quantity)}</strong></div>)}<div className="checkout-total"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><p className="cart-note">All products and prices shown are sample portfolio content.</p><button type="button" className="text-link" onClick={()=>navigate('/cart')}>Edit bag</button></aside>
    </div>
  </div>
}
function About() {
  return <div className="inner-page about-page">
    <PageHead eyebrow="The idea behind UMBRA" title={<>Made for<br/><em>the after.</em></>} copy="Not everything needs to be seen to be felt. UMBRA is a streetwear concept built around restraint, presence, and the hours after dark."/>
    <section className="about-statement"><p className="label">01 / The name</p><h2 className="display">UMBRA means<br/>the shadow.</h2><p>It is the shape that exists beside the light. We take that idea into everyday uniforms: quiet forms, considered details, and silhouettes that speak without shouting.</p></section>
    <section className="about-columns"><div><p className="label">02 / The uniform</p><h2 className="display">Less noise.<br/>More presence.</h2></div><p>Our direction is rooted in oversized streetwear, deep tones, and pieces made to move with you. The collection details, fabric weights, and production notes will be updated as each piece is finalized.</p></section>
    <section className="about-end"><p className="label">03 / Season 01</p><h2 className="display">Stay in<br/>the shadows.</h2>{SOCIAL.instagram && <a className="solid-btn" href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Follow the story ↗</a>}</section>
  </div>
}
function Lookbook({ navigate }) {
  const looks = ['After Hours','Concrete Silence','Nocturnal Form','Low Light'];
  return <div className="inner-page lookbook-page">
    <PageHead eyebrow="Visual journal / Season 01" title={<>The<br/><em>Lookbook.</em></>} copy="A study in silhouette, shadow, and the spaces between."/>
    <div className="lookbook-grid">{looks.map((name,i)=><div className={`lookbook-tile tile-${i+1}`} key={name}><span className="label">UMBRA / 0{i+1}</span><strong className="display">{name}</strong><LogoMark className="lookbook-mark" /></div>)}</div>
    <div className="lookbook-cta"><p className="label">Season 01 / Available now</p><h2 className="display">Find your<br/>uniform.</h2><button className="solid-btn" onClick={()=>navigate('/shop')}>Explore the drop ↗</button></div>
  </div>
}
export default function Pages({ path, navigate, cart, addToCart, updateQuantity, removeFromCart, wishlist = [], toggleWishlist = () => {}, recentSlugs = [] }) {
  const productMatch = path.match(/^\/product\/([^/]+)\/?$/)
  if (path === '/shop' || path === '/shop/') return <Shop navigate={navigate} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} recentSlugs={recentSlugs}/>
  if (path === '/wishlist' || path === '/wishlist/') return <Wishlist navigate={navigate} wishlist={wishlist} toggleWishlist={toggleWishlist}/>
  if (path === '/cart' || path === '/cart/') return <Cart cart={cart} navigate={navigate} updateQuantity={updateQuantity} removeFromCart={removeFromCart}/>
  if (path === '/checkout' || path === '/checkout/') return <Checkout cart={cart} navigate={navigate}/>
  if (path === '/about' || path === '/about/') return <About/>
  if (path === '/lookbook' || path === '/lookbook/') return <Lookbook navigate={navigate}/>
  if (productMatch) return <Product slug={productMatch[1]} navigate={navigate} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist}/>
  return <div className="inner-page not-found"><p className="label">404 / Page not found</p><h1 className="display">Wrong<br/>turn.</h1><p className="page-intro">This page does not exist. The collection is still waiting.</p><div className="not-found-actions"><button className="solid-btn" onClick={()=>navigate('/')}>Back home ↗</button><button className="text-link" onClick={()=>navigate('/shop')}>Explore the drop</button></div></div>
}
function Wishlist({ navigate, wishlist, toggleWishlist }) {
  const items = PRODUCTS.filter(product => wishlist.includes(product.slug))
  return <div className="inner-page wishlist-page">
    <PageHead eyebrow="Your selection / UMBRA" title={<>Your<br/><em>Wishlist.</em></>} copy="The pieces you want to keep close." />
    {!items.length ? <div className="cart-empty"><p className="label">Nothing in your wishlist yet</p><h2 className="display">Keep what<br/>you love.</h2><button className="solid-btn" onClick={() => navigate('/shop')}>Explore the drop ↗</button></div> : <div className="store-grid">{items.map(product => <ProductCard key={product.slug} product={product} navigate={navigate} wishlist={wishlist} toggleWishlist={toggleWishlist}/>)}</div>}
  </div>
}
function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  return <form className="newsletter-form" onSubmit={event => { event.preventDefault(); if (email.trim()) setSubmitted(true) }}>
    <label htmlFor="newsletter-email">{submitted ? 'You are on the list.' : 'Get the next drop note.'}</label>
    {!submitted && <><input id="newsletter-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Your email address" required autoComplete="email"/><button type="submit" aria-label="Join newsletter">Join ↗</button></>}
    {submitted && <p role="status">Demo signup only — no email was stored or sent.</p>}
  </form>
}
export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-top">
      <div className="footer-brand"><a className="footer-logo" href="/" data-route="true" aria-label="UMBRA home"><Logo /></a><a className="footer-word display" href="/" data-route="true" aria-hidden="true" tabIndex={-1}>UMBRA</a><p className="footer-tagline">Streetwear for after midnight.</p></div>
      <div className="footer-column"><p className="label">Explore</p><a href="/shop" data-route="true">Shop all pieces ↗</a><a href="/lookbook" data-route="true">Lookbook ↗</a><a href="/about" data-route="true">Our story ↗</a></div>
      <div className="footer-column"><p className="label">Help</p><a href="/cart" data-route="true">Shopping bag ↗</a><a href="/checkout" data-route="true">Checkout ↗</a>{SOCIAL.instagram && <a href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Contact us ↗</a>}</div>
      <div className="footer-column"><p className="label">The drop note</p>{SOCIAL.instagram && <a href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Instagram ↗</a>}{SOCIAL.tiktok && <a href={`https://tiktok.com/@${SOCIAL.tiktok}`} target="_blank" rel="noreferrer">TikTok ↗</a>}<NewsletterSignup /></div>
    </div>
    <div className="footer-bottom label"><span>© 2026 UMBRA</span><span>Made for the hours that belong to you.</span><button type="button" className="footer-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button></div>
  </footer>
}
