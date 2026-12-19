import { useEffect, useRef, useState } from 'react'

export default function ProductModal({ product, art, onClose }) {
  const sizes = product.sizes || ['S', 'M', 'L', 'XL']
  const oneSize = sizes.length === 1
  const [size, setSize] = useState(oneSize ? sizes[0] : null)
  const [copied, setCopied] = useState(false)
  const box = useRef(null)
  const closeBtn = useRef(null)

  // Focus, Esc, Tab trap, scroll lock, and give focus back on close.
  useEffect(() => {
    const opener = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab') return
      const f = box.current.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [onClose])



  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="pm-title" ref={box}>
        <button type="button" className="modal-close" onClick={onClose} ref={closeBtn} aria-label="Close">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <div className="modal-media">{art}</div>

        <div className="modal-info">
          {product.tag && <span className="label" style={{ color: 'var(--accent-lt)' }}>{product.tag}</span>}
          <h3 className="display" id="pm-title">{product.name}</h3>
          <p className="modal-price">{product.price}</p>
          <p className="modal-note">{product.note}</p>

          <fieldset className="sizes">
            <legend className="label">Size</legend>
            <div className="size-row">
              {sizes.map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`size${size === s ? ' on' : ''}`}
                  aria-pressed={size === s}
                  onClick={() => { setSize(s); setCopied(false) }}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <a className="order-btn" href="/shop" data-route="true" onClick={onClose}>Explore the shop ↗</a>
          <p className="modal-hint label" role="status">Portfolio preview only. Add pieces to your bag from the shop.</p>
        </div>
      </div>
    </div>
  )
}
