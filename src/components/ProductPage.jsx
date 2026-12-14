import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { useCart } from '../lib/CartContext.jsx'
import { COLORS, FALLBACK_PRODUCTS } from '../lib/catalog.js'

const WISH_KEY = 'niknim_wishlist'
const loadWish = () => { try { return new Set(JSON.parse(localStorage.getItem(WISH_KEY) || '[]')) } catch { return new Set() } }

export default function ProductPage({ slug }) {
  const { addItem, setToast } = useCart()
  const [p, setP] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [idx, setIdx] = useState(0)
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [wish, setWish] = useState(loadWish)

  useEffect(() => {
    const fallback = FALLBACK_PRODUCTS.find((item) => item.slug === slug) || null
    const q = query(collection(db, 'products'), where('slug', '==', slug))
    const un = onSnapshot(q, (s) => {
      if (s.empty) {
        if (fallback) { setP(fallback); setNotFound(false) }
        else setNotFound(true)
        return
      }
      const d = s.docs[0]
      setP({ id: d.id, ...d.data() })
      setNotFound(false)
    }, () => {
      if (fallback) { setP(fallback); setNotFound(false) }
      else setNotFound(true)
    })
    return un
  }, [slug])

  useEffect(() => { setIdx(0); setColor(''); setSize(''); setQty(1) }, [slug])

  if (notFound) {
    return (
      <section className="pdp">
        <p className="auth-sub">Product not found. It may be unpublished or the link is wrong.</p>
        <a className="wlink" href="#/">Back to home</a>
      </section>
    )
  }
  if (!p) return <section className="pdp"><p className="auth-sub">Loading…</p></section>

  const imgs = p.imgs?.length ? p.imgs : [p.img].filter(Boolean)
  const price = p.discountPrice || p.price
  const off = p.off || (p.discountPrice && p.price > p.discountPrice ? `${Math.round((1 - p.discountPrice / p.price) * 100)}% off` : '')

  const colorList = Array.isArray(p.colors) && p.colors.length ? p.colors : (p.color ? [p.color] : [])
  const sizeList = Array.isArray(p.sizes) && p.sizes ? p.sizes : []
  const selColor = colorList.includes(color) ? color : (colorList[0] || '')
  const selSize = sizeList.includes(size) ? size : (sizeList[0] || '')
  const out = p.stock === 'out'
  const qtyCap = p.qty != null && p.qty !== '' && Number(p.qty) > 0 ? Math.max(1, Number(p.qty)) : 99
  const wished = wish.has(p.id)

  const variant = { ...p, color: selColor, size: selSize }
  const add = () => addItem(variant, qty)
  const buyNow = () => { addItem(variant, qty); setToast('Added to cart — open cart to checkout') }
  const toggleWish = () => setWish((prev) => {
    const n = new Set(prev)
    if (n.has(p.id)) n.delete(p.id); else n.add(p.id)
    try { localStorage.setItem(WISH_KEY, JSON.stringify([...n])) } catch {}
    return n
  })
  const stockText = out ? 'Out of stock' : p.stock === 'low' ? 'Low stock' : 'In stock'
  const stockColor = out ? '#EE5858' : p.stock === 'low' ? '#C77700' : '#2DB224'

  return (
    <section className="pdp">
      <a className="wlink" href="#/shop">← Back to shop</a>
      <div className="pdp-grid">
        <div className="pdp-media">
          <img src={imgs[Math.min(idx, imgs.length - 1)]} alt={p.name} />
          {imgs.length > 1 && (
            <div className="pdp-thumbs">
              {imgs.map((u, k) => <img key={k} src={u} alt="" className={k === idx ? 'on' : undefined} onClick={() => setIdx(k)} />)}
            </div>
          )}
        </div>
        <div className="pdp-info">
          {p.badge && <span className="pill" style={{ position: 'static', display: 'inline-block', background: p.badge === 'NEW' ? '#55A02D' : '#8D3955' }}>{p.badge}</span>}
          <h1>{p.name}</h1>
          <div className="price-row" style={{ marginTop: 8 }}>
            <strong>₹{price}</strong>
            {p.discountPrice && p.price > p.discountPrice && <del>₹{p.price}</del>}
            {off && <em>{off}</em>}
          </div>
          <p className="pdp-stock" style={{ color: stockColor, fontWeight: 600 }}>{stockText}</p>

          {colorList.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <span style={{ font: '600 13px "Plus Jakarta Sans",sans-serif', color: 'var(--ink)' }}>Color: <span style={{ fontWeight: 400 }}>{selColor}</span></span>
              <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                {colorList.map((c) => {
                  const hex = COLORS.find((x) => x.name === c)?.hex || '#C4C4C4'
                  const on = selColor === c
                  return (
                    <button key={c} type="button" aria-label={c} aria-pressed={on} onClick={() => setColor(c)}
                      style={{ width: 34, height: 34, borderRadius: '50%', background: hex, cursor: 'pointer', padding: 0,
                        border: on ? '2px solid #fff' : '1px solid #D8D8D8',
                        boxShadow: on ? '0 0 0 2px var(--maroon, #8D3955)' : 'none' }} />
                  )
                })}
              </div>
            </div>
          )}

          {sizeList.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <span style={{ font: '600 13px "Plus Jakarta Sans",sans-serif', color: 'var(--ink)' }}>Size: <span style={{ fontWeight: 400 }}>{selSize}</span></span>
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                {sizeList.map((s) => {
                  const on = selSize === s
                  return (
                    <button key={s} type="button" aria-pressed={on} onClick={() => setSize(s)}
                      style={{ minWidth: 46, height: 46, padding: '0 10px', cursor: 'pointer', borderRadius: 4,
                        font: '600 14px "Public Sans",sans-serif',
                        border: on ? '2px solid var(--maroon, #8D3955)' : '1px solid var(--line, #E3E3E3)',
                        background: on ? '#FFF2F8' : '#fff', color: on ? 'var(--maroon, #8D3955)' : '#252525' }} />
                  )
                })}
              </div>
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <span style={{ font: '600 13px "Plus Jakarta Sans",sans-serif', color: 'var(--ink)' }}>Quantity</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
              <button type="button" aria-label="Decrease quantity" disabled={out || qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}
                style={{ width: 40, height: 40, borderRadius: 4, cursor: out || qty <= 1 ? 'not-allowed' : 'pointer', border: '1px solid var(--line, #E3E3E3)', background: '#fff', font: '600 18px sans-serif' }}>−</button>
              <span style={{ minWidth: 32, textAlign: 'center', font: '600 15px "Public Sans",sans-serif' }}>{qty}</span>
              <button type="button" aria-label="Increase quantity" disabled={out || qty >= qtyCap} onClick={() => setQty((q) => Math.min(qtyCap, q + 1))}
                style={{ width: 40, height: 40, borderRadius: 4, cursor: out || qty >= qtyCap ? 'not-allowed' : 'pointer', border: '1px solid var(--line, #E3E3E3)', background: '#fff', font: '600 18px sans-serif' }}>+</button>
              {p.stock === 'low' && p.qty != null && p.qty !== '' && Number(p.qty) > 0 && <span style={{ font: '500 12px "Public Sans",sans-serif', color: '#C77700' }}>Hurry — only {Number(p.qty)} left</span>}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button className="btn btn-primary" disabled={out} onClick={add} style={{ flex: 1, opacity: out ? 0.6 : 1 }}>{out ? 'Out of stock' : 'Add to cart'}</button>
            <button className="btn btn-primary" disabled={out} onClick={buyNow} style={{ flex: 1, background: '#171717', opacity: out ? 0.6 : 1 }}>Buy now</button>
          </div>
          <button type="button" className="btn-outline" onClick={toggleWish} aria-pressed={wished}
            style={{ width: '100%', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, ...(wished ? { color: '#fff', background: '#D94FA3', borderColor: '#D94FA3' } : {}) }}>
            <svg viewBox="0 0 24 24" fill={wished ? '#fff' : 'none'} style={{ width: 18, height: 18 }}>
              <path d="M12 19s-6.5-4.3-8.3-8A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 20.3 11c-1.8 3.7-8.3 8-8.3 8Z" stroke={wished ? '#fff' : 'currentColor'} strokeWidth="1.7" />
            </svg>
            {wished ? 'In wishlist ♥' : 'Add to wishlist'}
          </button>

          <p className="pdp-desc">{p.description || p.sub}</p>
          <p className="auth-sub">Category: {p.category || '—'} · {p.count ? `Rated by ${p.count.replace(/[()]/g, '')} customers` : 'New arrival'}</p>
        </div>
      </div>
    </section>
  )
}
