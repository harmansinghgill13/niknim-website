import { useEffect, useRef, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { useCart } from '../lib/CartContext.jsx'

const PRODUCTS = [
  { name: 'Ivory Chikankari kurta set', sub: 'women pure cotton kurta set', price: '₹999', mrp: '₹1,099', off: '(9% Off)', count: '(2,183)', badge: 'SALE', badgeBg: '#8D3955', img: '/product-1.png', slug: 'ivory-chikankari-kurta-set' },
  { name: 'Blush georgette anarkali', sub: 'flowy festive party set', price: '₹1,899', mrp: '₹2,299', off: '(17% Off)', count: '(1,542)', badge: 'SALE', badgeBg: '#8D3955', img: '/product-2.png', slug: 'blush-georgette-anarkali' },
  { name: 'Mint cotton short kurta', sub: 'breathable summer staple', price: '₹799', mrp: '₹999', off: '(20% Off)', count: '(3,207)', badge: 'NEW', badgeBg: '#55A02D', img: '/product-3.png', slug: 'mint-cotton-short-kurta' },
  { name: 'Rose thread-work 3-piece', sub: 'kurta + dupatta + palazzo', price: '₹1,599', mrp: '₹1,999', off: '(20% Off)', count: '(986)', badge: 'NEW', badgeBg: '#55A02D', img: '/product-4.png', slug: 'rose-thread-work-3-piece' },
  { name: 'Lilac chikankari day set', sub: 'soft hues, everyday fit', price: '₹1,299', mrp: '₹1,549', off: '(16% Off)', count: '(2,558)', badge: 'SALE', badgeBg: '#8D3955', img: '/product-1.png', slug: 'lilac-chikankari-day-set' },
  { name: 'Pearl white co-ord set', sub: 'matched and effortless', price: '₹1,399', mrp: '₹1,679', off: '(17% Off)', count: '(1,204)', badge: 'SALE', badgeBg: '#8D3955', img: '/product-2.png', slug: 'pearl-white-coord-set' },
  { name: 'Crimson shadow-work kurti', sub: 'office-ready single kurta', price: '₹899', mrp: '₹1,499', off: '(40% Off)', count: '(864)', badge: 'SALE', badgeBg: '#8D3955', img: '/product-3.png', slug: 'crimson-festive-kurti' },
  { name: 'Kids chikankari frock set', sub: 'girls ethnic everyday wear', price: '₹649', mrp: '₹799', off: '(19% Off)', count: '(1,031)', badge: 'NEW', badgeBg: '#55A02D', img: '/product-4.png', slug: 'kids-chikankari-frock-set' },
]

const WLink = ({ label, href = '#' }) => (
  <a className="wlink" href={href}>
    {label}
    <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </a>
)

const ArrowRound = () => (
  <svg viewBox="0 0 20 20" fill="none"><path d="M5 10h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

function ProductCard({ p }) {
  const { addItem } = useCart()
  const imgs = (p.imgs && p.imgs.length ? p.imgs : [p.img]).filter(Boolean)
  const [idx, setIdx] = useState(0)
  const cur = imgs[Math.min(idx, imgs.length - 1)]
  const step = (d) => setIdx((x) => (x + d + imgs.length) % imgs.length)
  const href = p.slug ? `#/product/${p.slug}` : '#bestsellers'
  return (
    <article className="pcard">
      <div className="pmedia">
        <a href={href} aria-label={p.name}><img src={cur} alt={p.name} /></a>
        {imgs.length > 1 && (
          <>
            <button type="button" className="parw parw-l" aria-label="Previous image" onClick={() => step(-1)}>
              <svg viewBox="0 0 24 24" fill="none"><path d="M14 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className="parw parw-r" aria-label="Next image" onClick={() => step(1)}>
              <svg viewBox="0 0 24 24" fill="none"><path d="M10 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="pdots">
              {imgs.map((_, k) => <i key={k} className={k === idx ? 'on' : undefined} />)}
            </div>
          </>
        )}
        <span className="pill" style={{ background: p.badgeBg || (p.badge === 'NEW' ? '#55A02D' : '#8D3955') }}>{p.badge}</span>
      </div>
      <div className="pinfo">
        <div className="pstars">
          <span className="stars">★★★★★</span>
          <span className="pcount"> {p.count}</span>
        </div>
        <h3><a href={href}>{p.name}</a></h3>
        <p className="sub">{p.description || p.sub}</p>
        <div className="price-row">
          <strong>₹{p.discountPrice || (typeof p.price === 'number' ? p.price : String(p.price).replace('₹', ''))}</strong>
          {p.discountPrice != null && p.price ? <del>₹{typeof p.price === 'number' ? p.price : String(p.price).replace('₹', '')}</del> : p.mrp ? <del>{p.mrp}</del> : null}
          <em>{p.off}</em>
        </div>
        <button className="btn btn-primary" onClick={() => addItem(p)} style={{ width: '100%', marginTop: 8 }}>Add to cart</button>
      </div>
    </article>
  )
}

export default function Cards() {
  const rowRef = useRef(null)
  const [live, setLive] = useState(null)
  useEffect(() => onSnapshot(
    query(collection(db, 'products'), where('status', '==', 'published')),
    (s) => setLive(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    () => setLive(null),
  ), [])
  const products = live && live.length ? live : PRODUCTS
  const categories = [
    { title: 'Chikankari', sub: 'The signature collection', img: '/cat-chikankari.png', cat: 'Chikankari' },
    { title: 'Short kurtas', sub: 'Easy, everyday favourites', img: '/cat-kurtas.png', cat: 'Short Kurta' },
    { title: 'Co-ord sets', sub: 'Effortlessly put together', img: '/cat-coord.png', cat: 'Co-ord Sets' },
    { title: '3-piece sets', sub: 'A complete expression', img: '/cat-3piece.png', dim: true, cat: '3-Piece Sets' },
  ]

  return (
    <>
      {/* categories */}
      <section className="styles px section-in" id="categories" style={{ animationDelay: '.2s' }}>
        <div className="sec-head">
          <div className="sec-title">
            <span className="eyebrow">Find your everyday</span>
            <h2>A wardrobe, wonderfully you.</h2>
          </div>
          <WLink label="Shop all styles" href="#/shop" />
        </div>
        <div className="cat-grid">
          {categories.map((c) => (
            <a key={c.title} href={`#/shop?category=${encodeURIComponent(c.cat)}`} className={c.dim ? 'cat-card dim' : 'cat-card'} style={{ textDecoration: 'none', color: 'inherit' }}>
              <img src={c.img} alt={`${c.title} — ${c.sub}`} />
              <figcaption className="cat-cap">
                <div><h3>{c.title}</h3><small>{c.sub}</small></div>
                <ArrowRound />
              </figcaption>
            </a>
          ))}
        </div>
      </section>

      {/* bestsellers */}
      <section className="best px section-in" id="bestsellers" style={{ animationDelay: '.35s' }}>
        <div className="sec-head center">
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 500, color: 'var(--maroon)', fontSize: 28 }}>Bestsellers</h2>
          <div className="grouplink">
            <WLink label="Shop all bestsellers" href="#/shop" />
            <div className="car-arrows">
              <button className="carbtn" aria-label="Scroll bestsellers left" onClick={() => rowRef.current?.scrollBy({ left: -652, behavior: 'smooth' })}>
                <svg viewBox="0 0 24 24" fill="none"><path d="M13 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <button className="carbtn" aria-label="Scroll bestsellers right" onClick={() => rowRef.current?.scrollBy({ left: 652, behavior: 'smooth' })}>
                <svg viewBox="0 0 24 24" fill="none"><path d="M11 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>
        </div>
        <div className="product-row" ref={rowRef}>
          {products.map((p) => <ProductCard key={p.id || p.name} p={p} />)}
        </div>
      </section>
    </>
  )
}
