import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase.js'

export default function ProductPage({ slug }) {
  const [p, setP] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const q = query(collection(db, 'products'), where('slug', '==', slug))
    const un = onSnapshot(q, (s) => {
      if (s.empty) return setNotFound(true)
      const d = s.docs[0]
      setP({ id: d.id, ...d.data() })
      setNotFound(false)
    }, () => setNotFound(true))
    return un
  }, [slug])

  useEffect(() => { setIdx(0) }, [slug])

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

  return (
    <section className="pdp">
      <a className="wlink" href="#/">← Back to shop</a>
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
          <p className="pdp-stock">{p.stock === 'out' ? 'Out of stock' : p.stock === 'low' ? 'Low stock' : 'In stock'}</p>
          <p className="pdp-desc">{p.description || p.sub}</p>
          <p className="auth-sub">Category: {p.category || '—'} · {p.count ? `Rated by ${p.count.replace(/[()]/g, '')} customers` : 'New arrival'}</p>
        </div>
      </div>
    </section>
  )
}
