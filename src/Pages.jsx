import { useEffect, useMemo, useState } from 'react'
import Countdown from './Countdown.jsx'
import { DROP_DATE, ORDER, SOCIAL } from './config.js'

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
    {shape === 'hoodie' && <><path d="M38 24 Q50 44 62 24 M45 36 V50 M55 36 V50 M36 68 H64 L67 82 H33 Z" fill="none" /></>}
  </svg>
}
function ProductCard({ product, navigate }) {
  return <article className="store-card">
    <a href={`/product/${product.slug}`} data-route="true" className="store-card-link" onClick={(e) => { e.preventDefault(); navigate(`/product/${product.slug}`) }}>
      <div className="store-card-media"><span className="label store-card-index">{product.tag || product.category}</span><Garment shape={product.shape} /><span className="store-card-cta">View piece <b>↗</b></span></div>
      <div className="store-card-meta"><div><h3>{product.name}</h3><p>{product.note}</p></div><strong>{product.price}</strong></div>
    </a>
  </article>
}
function PageHead({ eyebrow, title, copy }) {
  return <header className="page-head"><p className="label">{eyebrow}</p><h1 className="display">{title}</h1>{copy && <p className="page-intro">{copy}</p>}</header>
}
function Shop({ navigate }) {
  const [category, setCategory] = useState('All')
  const items = PRODUCTS.filter(p => category === 'All' || p.category === category)
  return <div className="inner-page shop-page">
    <PageHead eyebrow="Season 01 / The collection" title={<>The<br/><em>Drop.</em></>} copy="Uniforms for the hours that belong to you. Explore the first UMBRA collection." />
    <div className="shop-toolbar"><Countdown to={DROP_DATE} /><div className="filters" aria-label="Filter products">{CATEGORIES.map(c => <button key={c} type="button" className={category === c ? 'active' : ''} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}</div></div>
    <p className="label results-count">{String(items.length).padStart(2,'0')} pieces / {category}</p>
    <div className="store-grid">{items.map(p => <ProductCard key={p.slug} product={p} navigate={navigate} />)}</div>
  </div>
}
function Product({ slug, navigate }) {
  const product = PRODUCTS.find(p => p.slug === slug)
  const [size, setSize] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => { setSize(''); setCopied(false) }, [slug])
  if (!product) return <div className="inner-page not-found"><p className="label">404 / Piece not found</p><h1 className="display">Lost in<br/>the dark.</h1><button className="solid-btn" onClick={() => navigate('/shop')}>Back to shop ↗</button></div>
  const message = `Hi UMBRA — I'd like to order: ${product.name} / ${product.note} / Size ${size} / ${product.price}`
  const href = ORDER.whatsapp ? `https://wa.me/${ORDER.whatsapp}?text=${encodeURIComponent(message)}` : `https://ig.me/m/${ORDER.instagram}`
  const order = () => {
    if (!size) return
    if (!ORDER.whatsapp) { navigator.clipboard?.writeText(message).then(() => setCopied(true)).catch(() => {}) }
  }
  return <div className="inner-page product-page">
    <p className="label product-crumb"><a href="/shop" data-route="true" onClick={(e)=>{e.preventDefault();navigate('/shop')}}>Shop</a> / {product.category} / {product.name}</p>
    <div className="product-layout">
      <div className="product-art-panel"><span className="label">UMBRA / 01</span><Garment shape={product.shape}/><span className="product-art-word display">UMBRA</span></div>
      <div className="product-details">
        <p className="label">{product.tag || 'Season 01'} / {product.category}</p><h1 className="display">{product.name}</h1><p className="product-price">{product.price}</p><p className="product-description">{product.note}. Designed for everyday rotation, built around a relaxed streetwear silhouette.</p>
        <div className="product-rule" />
        <p className="label">Select size</p><div className="product-sizes">{product.sizes.map(s=><button key={s} className={size===s?'selected':''} aria-pressed={size===s} onClick={()=>{setSize(s);setCopied(false)}}>{s}</button>)}</div>
        <a className={`solid-btn order-link${size?'':' disabled'}`} href={size?href:undefined} target="_blank" rel="noreferrer" onClick={e=>{if(!size){e.preventDefault();return}order()}}>{size ? (ORDER.whatsapp?'Order on WhatsApp':'Order on Instagram') : 'Choose a size first'} <span>↗</span></a>
        <p className="label order-feedback" role="status">{copied?'Order details copied — paste them in the DM.':ORDER.whatsapp?'Opens WhatsApp with your order.':'Opens Instagram DM and copies your order details.'}</p>
        <div className="product-rule"/>
        <details className="product-accordion"><summary>Fit & details <span>＋</span></summary><p>Relaxed streetwear fit. Please confirm measurements and availability with us before ordering.</p></details>
        <details className="product-accordion"><summary>Shipping & returns <span>＋</span></summary><p>Shipping and exchange details will be confirmed directly when placing your order.</p></details>
      </div>
    </div>
    <section className="related-products"><div className="section-head"><h2 className="display">Keep<br/>exploring.</h2><a className="text-link" href="/shop" data-route="true" onClick={e=>{e.preventDefault();navigate('/shop')}}>Shop all ↗</a></div><div className="store-grid">{PRODUCTS.filter(p=>p.slug!==slug).slice(0,3).map(p=><ProductCard key={p.slug} product={p} navigate={navigate}/>)}</div></section>
  </div>
}
function About() {
  return <div className="inner-page about-page">
    <PageHead eyebrow="The idea behind UMBRA" title={<>Made for<br/><em>the after.</em></>} copy="Not everything needs to be seen to be felt. UMBRA is a streetwear concept built around restraint, presence, and the hours after dark."/>
    <section className="about-statement"><p className="label">01 / The name</p><h2 className="display">UMBRA means<br/>the shadow.</h2><p>It is the shape that exists beside the light. We take that idea into everyday uniforms: quiet forms, considered details, and silhouettes that speak without shouting.</p></section>
    <section className="about-columns"><div><p className="label">02 / The uniform</p><h2 className="display">Less noise.<br/>More presence.</h2></div><p>Our direction is rooted in oversized streetwear, deep tones, and pieces made to move with you. The collection details, fabric weights, and production notes will be updated as each piece is finalized.</p></section>
    <section className="about-end"><p className="label">03 / Season 01</p><h2 className="display">Stay in<br/>the shadows.</h2><a className="solid-btn" href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Follow the story ↗</a></section>
  </div>
}
function Lookbook({ navigate }) {
  const looks = ['After Hours','Concrete Silence','Nocturnal Form','Low Light'];
  return <div className="inner-page lookbook-page">
    <PageHead eyebrow="Visual journal / Season 01" title={<>The<br/><em>Lookbook.</em></>} copy="A study in silhouette, shadow, and the spaces between."/>
    <div className="lookbook-grid">{looks.map((name,i)=><div className={`lookbook-tile tile-${i+1}`} key={name}><span className="label">UMBRA / 0{i+1}</span><strong className="display">{name}</strong><span className="lookbook-mark">U.</span></div>)}</div>
    <div className="lookbook-cta"><p className="label">Season 01 / Available now</p><h2 className="display">Find your<br/>uniform.</h2><button className="solid-btn" onClick={()=>navigate('/shop')}>Explore the drop ↗</button></div>
  </div>
}
export default function Pages({ path, navigate }) {
  const productMatch = path.match(/^\/product\/([^/]+)\/?$/)
  if (path === '/shop' || path === '/shop/') return <Shop navigate={navigate}/>
  if (path === '/about' || path === '/about/') return <About/>
  if (path === '/lookbook' || path === '/lookbook/') return <Lookbook navigate={navigate}/>
  if (productMatch) return <Product slug={productMatch[1]} navigate={navigate}/>
  return <div className="inner-page not-found"><p className="label">404 / Page not found</p><h1 className="display">Wrong<br/>turn.</h1><button className="solid-btn" onClick={()=>navigate('/')}>Back home ↗</button></div>
}
export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-top"><a className="footer-word display" href="/" data-route="true">UMBRA</a><div><p className="label">Follow the darkness</p><div className="footer-social"><a href={`https://instagram.com/${SOCIAL.instagram}`} target="_blank" rel="noreferrer">Instagram ↗</a><a href={`https://tiktok.com/@${SOCIAL.tiktok}`} target="_blank" rel="noreferrer">TikTok ↗</a></div></div></div><div className="footer-bottom label"><span>© 2026 UMBRA</span><span>Streetwear for after midnight.</span><a href="/" data-route="true">Back to top ↑</a></div></footer>
}
