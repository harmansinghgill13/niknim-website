import { useState, useEffect } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { useCart } from '../lib/CartContext.jsx'
import { FALLBACK_PRODUCTS } from '../lib/catalog.js'

const WISH_KEY = 'niknim_wishlist'
const loadWish = () => { try { return JSON.parse(localStorage.getItem(WISH_KEY) || '[]') || [] } catch { return [] } }

export default function Wishlist() {
  const { addItem } = useCart()
  const [products, setProducts] = useState(null)
  const [wish, setWish] = useState(loadWish)
  const [added, setAdded] = useState(null)

  useEffect(() => {
    const un = onSnapshot(query(collection(db, 'products'), where('status', '==', 'published')), (s) => {
      setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    }, () => setProducts([]))
    return un
  }, [])

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(null), 1600)
    return () => clearTimeout(t)
  }, [added])

  const removeWish = (id) => {
    const next = wish.filter((x) => x !== id)
    setWish(next)
    try { localStorage.setItem(WISH_KEY, JSON.stringify(next)) } catch {}
  }

  const source = products && products.length ? products : (products === null ? [] : FALLBACK_PRODUCTS)
  const rows = source.filter((p) => wish.includes(p.id))

  return (
    <div className="wishpage" style={{ width: '100%', maxWidth: 1440, background: 'white', overflow: 'hidden', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex' }}>
      <style>{`
        @media (max-width:1279px){
          .wishpage .wp-table-sec{overflow-x:auto!important}
          .wishpage .wp-table-card{min-width:1280px}
        }
        @media (max-width:1120px){
          .wishpage .wp-nav{display:none!important}
        }
        @media (max-width:760px){
          .wishpage .wp-head{height:auto!important;max-width:100vw!important}
          .wishpage .wp-top,.wishpage .wp-navbar{position:static!important;width:100vw!important;max-width:100vw!important}
          .wishpage .wp-top{flex-wrap:wrap;justify-content:center!important;gap:6px!important;padding-left:16px!important;padding-right:16px!important;display:block!important}
          .wishpage .wp-top div{font-size:11px!important}
          .wishpage .wp-top>div{display:block!important;width:100vw!important;margin-left:-16px!important;overflow:visible!important;text-align:center}
          .wishpage .wp-top>div>div{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;align-items:center!important;gap:6px 10px!important;overflow:visible!important;width:100%!important}
          .wishpage .wp-navbar{padding-left:16px!important;padding-right:16px!important}
          .wishpage .wp-navbar>div{gap:12px!important}
          .wishpage .wp-crumb{padding-left:20px!important;padding-right:20px!important;height:auto!important;min-height:70px}
          .wishpage .wp-table-sec{padding-left:16px!important;padding-right:16px!important;padding-top:32px!important;padding-bottom:32px!important}
          .wishpage .wp-news-strip{height:auto!important;padding:32px 20px!important}
          .wishpage .wp-news{position:static!important;width:auto!important;left:auto!important;top:auto!important;flex-direction:column!important;align-items:flex-start!important;gap:20px!important}
          .wishpage .wp-news-copy{width:100%!important;max-width:386px}
          .wishpage .wp-news-group{width:100%;flex-wrap:wrap;gap:10px!important}
          .wishpage .wp-news-input{width:100%!important;max-width:340px}
          .wishpage .wp-foot{padding:32px 20px!important}
          .wishpage .wp-foot-grid{flex-wrap:wrap;gap:28px 20px!important}
          .wishpage .wp-foot-grid>div{width:auto!important;max-width:100%}
          .wishpage .wp-copy{padding-left:20px!important;padding-right:20px!important}
        }
      `}</style>
      <div className="wp-crumb" style={{ alignSelf: 'stretch', height: 70, paddingLeft: 80, paddingRight: 80, background: 'var(--Light-Pink-Main-Sections, #FFF2F8)', overflow: 'hidden', justifyContent: 'space-between', alignItems: 'center', display: 'inline-flex' }}>
        <div style={{ overflow: 'hidden', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'flex' }}>
          <div style={{ width: 18, height: 18, position: 'relative', color: 'var(--Primary, #D94FA3)' }}>
            <svg viewBox="0 0 24 24" fill="none" style={{ width: 18, height: 18 }}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          </div>
          <a href="#/" style={{ textDecoration: 'none', color: '#5F6C72', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '20px', wordWrap: 'break-word' }}>Home</a>
          <div style={{ width: 12, height: 12, position: 'relative', overflow: 'hidden', color: '#929FA5' }}>
            <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12 }}><path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={{ color: 'var(--Primary, #D94FA3)', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '20px', wordWrap: 'break-word' }}>Wishlist</div>
        </div>
      </div>
      <div className="wp-table-sec" style={{ alignSelf: 'stretch', paddingLeft: 80, paddingRight: 80, paddingTop: 70, paddingBottom: 70, overflow: 'hidden', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
        <div className="wp-table-card" style={{ alignSelf: 'stretch', background: 'white', borderRadius: 4, outline: '1px #E4E7E9 solid', outlineOffset: '-1px', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
          <div style={{ width: '100%', paddingLeft: 24, paddingRight: 24, paddingTop: 20, paddingBottom: 20, justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex' }}>
            <div style={{ color: 'var(--header-section, #7B2943)', fontSize: 18, fontFamily: 'Cormorant Garamond', fontWeight: '500', lineHeight: '24px', wordWrap: 'break-word' }}>Wishlist</div>
          </div>
          <div style={{ width: '100%', paddingLeft: 24, paddingRight: 24, paddingTop: 10, paddingBottom: 10, background: '#F2F4F5', outline: '1px var(--Light-Pink-Main-Sections, #FFF2F8) solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 16, display: 'inline-flex' }}>
            <div style={{ width: 579, color: '#475156', fontSize: 12, fontFamily: 'Public Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '18px', wordWrap: 'break-word' }}>Products</div>
            <div style={{ width: 200, color: '#475156', fontSize: 12, fontFamily: 'Public Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '18px', wordWrap: 'break-word' }}>Price</div>
            <div style={{ width: 200, color: '#475156', fontSize: 12, fontFamily: 'Public Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '18px', wordWrap: 'break-word' }}>Stock Status</div>
            <div style={{ width: 205, color: '#475156', fontSize: 12, fontFamily: 'Public Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '18px', wordWrap: 'break-word' }}>Actions</div>
          </div>
          <div style={{ width: '100%', padding: 24, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 16, display: 'flex' }}>
            {products === null && (
              <div style={{ width: '100%', padding: '28px 0', color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', lineHeight: '20px' }}>Loading…</div>
            )}
            {products !== null && rows.length === 0 && (
              <div style={{ width: '100%', flexDirection: 'column', alignItems: 'center', gap: 12, display: 'flex' }}>
                <div style={{ color: '#475156', fontSize: 14, fontFamily: 'Public Sans', lineHeight: '20px' }}>No products in your wishlist yet.</div>
                <a href="#/shop" style={{ color: 'var(--Primary, #D94FA3)', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '600', lineHeight: '20px' }}>Browse Shop</a>
              </div>
            )}
            {rows.map((p) => {
              const out = p.stock === 'out'
              const cur = p.discountPrice || p.price
              const mrp = p.price
              const mrpLen = String(mrp).length
              const isAdded = added === p.id
              return (
                <div key={p.id} style={{ width: '100%', justifyContent: 'center', alignItems: 'center', gap: 16, display: 'inline-flex' }}>
                  <a href={`#/product/${p.slug}`} style={{ paddingRight: 72, justifyContent: 'flex-start', alignItems: 'center', gap: 16, display: 'flex', textDecoration: 'none' }}>
                    <img style={{ width: 72, height: 72, borderRadius: 2, objectFit: 'cover' }} src={p.img || '/product-1.png'} alt={p.name} />
                    <div style={{ width: 419, color: '#475156', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '20px', wordWrap: 'break-word' }}>{p.name}</div>
                  </a>
                  <div style={{ width: 200, height: 20, position: 'relative' }}>
                    {mrp !== cur && <div style={{ left: 0, top: 0, position: 'absolute', color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', textDecoration: 'line-through', lineHeight: '20px', wordWrap: 'break-word' }}>₹{mrp}</div>}
                    <div style={{ left: mrp !== cur ? mrpLen * 8.4 : 0, top: 0, position: 'absolute', color: '#191C1F', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>₹{cur}</div>
                  </div>
                  <div style={{ width: 200, color: out ? '#EE5858' : '#2DB224', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '600', lineHeight: '20px', wordWrap: 'break-word' }}>{out ? 'OUT OF STOCK' : p.stock === 'low' ? 'LOW STOCK' : 'IN STOCK'}</div>
                  <div style={{ justifyContent: 'flex-start', alignItems: 'center', gap: 24, display: 'flex' }}>
                    <button type="button" disabled={out} onClick={() => { if (out) return; addItem(p); setAdded(p.id) }} style={{ paddingLeft: 24, paddingRight: 24, border: 'none', cursor: out ? 'not-allowed' : 'pointer', background: out ? '#ADB7BC' : 'var(--Primary, #D94FA3)', borderRadius: 2, justifyContent: 'center', alignItems: 'center', gap: 8, display: 'flex' }}>
                      <div style={{ color: 'white', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '700', textTransform: 'uppercase', lineHeight: '48px', letterSpacing: 0.17, wordWrap: 'break-word' }}>{isAdded ? 'Added ✓' : 'add to card'}</div>
                      <svg viewBox="0 0 24 24" fill="none" style={{ width: 20, height: 20 }}><path d="M4.5 7h13l1.3 10.2A2.5 2.5 0 0 1 16.3 20H7.7a2.5 2.5 0 0 1-2.5-2.8L4.5 7Z" stroke="white" strokeWidth="1.8" /><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9" stroke="white" strokeWidth="1.8" /></svg>
                    </button>
                    <button type="button" aria-label={`Remove ${p.name} from wishlist`} onClick={() => removeWish(p.id)} style={{ width: 24, height: 24, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}>
                      <svg viewBox="0 0 24 24" fill="none" style={{ width: 24, height: 24 }}><circle cx="12" cy="12" r="9" stroke="#929FA5" strokeWidth="1.5" /><path d="m9 9 6 6M15 9l-6 6" stroke="#929FA5" strokeWidth="1.5" strokeLinecap="round" /></svg>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div style={{ alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
        <div className="wp-news-strip" style={{ alignSelf: 'stretch', height: 150, position: 'relative', background: 'var(--header-section, #7B2943)', overflow: 'hidden' }}>
          <div className="wp-news" style={{ width: 1229, left: 105, top: 21, position: 'absolute', overflow: 'hidden', justifyContent: 'flex-start', alignItems: 'center', gap: 350, display: 'inline-flex' }}>
            <div className="wp-news-copy" style={{ width: 386, flexShrink: 0, overflow: 'hidden', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 8, display: 'inline-flex' }}>
              <div style={{ alignSelf: 'stretch', color: '#FCE4F2', fontSize: 12, fontFamily: 'Public Sans', fontWeight: '400', textTransform: 'uppercase', wordWrap: 'break-word' }}>niknim journal</div>
              <div style={{ alignSelf: 'stretch', color: 'white', fontSize: 24, fontFamily: 'Cormorant Garamond', fontWeight: '500', textTransform: 'uppercase', lineHeight: '40px', wordWrap: 'break-word' }}>Get 10% off your first order </div>
              <div style={{ color: 'white', fontSize: 16, fontFamily: 'Public Sans', fontWeight: '400', wordWrap: 'break-word' }}>Subscribe to our newsletter for exclusive offers,<br />new arrivals and fashion updates.</div>
            </div>
            <div className="wp-news-group" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0 }}>
              <div className="wp-news-input" style={{ width: 300, height: 50, padding: 12, background: 'white', boxShadow: '0px 12px 24px rgba(0, 0, 0, 0.12)', overflow: 'hidden', borderRadius: 3, justifyContent: 'flex-start', alignItems: 'center', display: 'flex' }}>
                <div style={{ color: '#77878F', fontSize: 16, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '24px', wordWrap: 'break-word' }}>Email address</div>
              </div>
              <div style={{ height: 50, paddingLeft: 24, paddingRight: 24, background: 'var(--Primary, #D94FA3)', overflow: 'hidden', borderRadius: 2, justifyContent: 'center', alignItems: 'center', gap: 8, display: 'flex' }}>
                <div style={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', color: 'white', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.17, wordWrap: 'break-word' }}>Subscribe</div>
                <svg viewBox="0 0 20 20" fill="none" style={{ width: 20, height: 20 }}><path d="M4 10h11M11 5.5 15.5 10 11 14.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>
          </div>
          <img style={{ width: 245, height: 245, left: -108, top: 0.05, position: 'absolute', transform: 'rotate(-5deg)', transformOrigin: 'top left', opacity: 0.35 }} src="/footer-deco-1.png" alt="" />
          <img style={{ width: 245, height: 245, left: 1511.26, top: 244.23, position: 'absolute', transform: 'rotate(-169deg)', transformOrigin: 'top left', opacity: 0.35 }} src="/footer-deco-2.png" alt="" />
        </div>
        <div className="wp-foot" style={{ alignSelf: 'stretch', paddingLeft: 80, paddingRight: 80, paddingTop: 50, paddingBottom: 50, background: '#FFFDF8', overflow: 'hidden', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', display: 'flex' }}>
          <div className="wp-foot-grid" style={{ alignSelf: 'stretch', overflow: 'hidden', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'inline-flex' }}>
            <div style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 24, display: 'inline-flex' }}>
              <div style={{ overflow: 'hidden', justifyContent: 'center', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                <img style={{ width: 50, height: 50 }} src="/logo.png" alt="Niknim Creation logo" />
                <div style={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', color: '#252525', fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', textTransform: 'uppercase', wordWrap: 'break-word' }}>niknim creation</div>
              </div>
              <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 8, display: 'flex' }}>
                <div style={{ width: 294, color: '#ADB7BC', fontSize: 16, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '24px', wordWrap: 'break-word' }}>Since 2020, Niknim Creation has been your trusted destination for stylish Chikankari collections for women.We are wholesalers &amp; retailers, offering beaut...</div>
                <div style={{ justifyContent: 'center', alignItems: 'center', gap: 12, display: 'inline-flex' }}>
                  <div style={{ color: '#252525', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '20px', wordWrap: 'break-word' }}>Follow us:</div>
                  <div style={{ justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex' }}>
                    <svg viewBox="0 0 24 24" fill="#252525" style={{ width: 16, height: 16 }}><path d="M23 4.9c-.8.4-1.7.6-2.6.8a4.5 4.5 0 0 0-7.7 4.1A12.8 12.8 0 0 1 3.5 5a4.5 4.5 0 0 0 1.4 6 4.4 4.4 0 0 1-2-.5v.1a4.5 4.5 0 0 0 3.6 4.4 4.6 4.6 0 0 1-2 .1 4.5 4.5 0 0 0 4.2 3.1A9 9 0 0 1 2 20.1a12.7 12.7 0 0 0 6.9 2c8.3 0 12.8-6.9 12.8-12.8v-.6c.9-.6 1.6-1.4 2.3-2.3-.8.4-1.7.6-2.6.7z" /></svg>
                    <svg viewBox="0 0 24 24" fill="#252525" style={{ width: 16, height: 16 }}><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.6v8h3.6z" /></svg>
                    <svg viewBox="0 0 24 24" fill="#252525" style={{ width: 16, height: 16 }}><path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5.1s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.5 1.9 1.8 0 3.2-1.9 3.2-4.7 0-2.4-1.7-4.1-4.2-4.1-2.9 0-4.6 2.1-4.6 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.1c0 .2-.2.2-.4.1-1.3-.6-2.1-2.5-2.1-4.1 0-3.3 2.4-6.4 7-6.4 3.7 0 6.5 2.6 6.5 6.1 0 3.7-2.3 6.6-5.5 6.6-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2-1.3 2.7A10 10 0 1 0 12 2z" /></svg>
                    <svg viewBox="0 0 24 24" fill="#252525" style={{ width: 16, height: 16 }}><path d="M12 2a10 10 0 0 0-10 10c0 2.2.9 4.2 2.3 5.7-.1.5-.5 1.7-1.4 2.4 0 0 1.7.1 3.2-.7 1.2.4 2.5.6 3.9.6s2.7-.2 3.9-.6c1.5.8 3.2.7 3.2.7-.9-.7-1.3-1.9-1.4-2.4A10 10 0 0 0 12 2zm-4 9.5a1.3 1.3 0 1 1 2.6 0 1.3 1.3 0 0 1-2.6 0zm5.4 0a1.3 1.3 0 1 1 2.6 0 1.3 1.3 0 0 1-2.6 0zm-4.6 3.2c.9.7 1.9 1 3.2 1s2.3-.3 3.2-1l.7.8c-1.1.9-2.4 1.3-3.9 1.3s-2.8-.4-3.9-1.3l.7-.8z" /></svg>
                    <svg viewBox="0 0 24 24" fill="#252525" style={{ width: 16, height: 16 }}><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.5v-7l6 3.5-6 3.5z" /></svg>
                    <svg viewBox="0 0 24 24" fill="#252525" style={{ width: 16, height: 16 }}><path d="M12 2c2.7 0 3 0 4.1.1 1.1 0 1.8.2 2.4.5.7.2 1.2.6 1.7 1.1.5.5.9 1 1.1 1.7.3.6.5 1.3.5 2.4.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c0 1.1-.2 1.8-.5 2.4a4.8 4.8 0 0 1-2.8 2.8c-.6.3-1.3.5-2.4.5-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-1.1 0-1.8-.2-2.4-.5a4.8 4.8 0 0 1-2.8-2.8c-.3-.6-.5-1.3-.5-2.4C2 15 2 14.7 2 12s0-3 .1-4.1c0-1.1.2-1.8.5-2.4.2-.7.6-1.2 1.1-1.7.5-.5 1-.9 1.7-1.1.6-.3 1.3-.5 2.4-.5C9 2 9.3 2 12 2zm0 1.8c-2.7 0-3 0-4 .1-1 0-1.5.2-1.9.3-.5.2-.8.4-1.2.8-.4.4-.6.7-.8 1.2-.1.4-.3.9-.3 1.9-.1 1-.1 1.3-.1 4s0 3 .1 4c0 1 .2 1.5.3 1.9.2.5.4.8.8 1.2.4.4.7.6 1.2.8.4.1.9.3 1.9.3 1 .1 1.3.1 4 .1s3 0 4-.1c1 0 1.5-.2 1.9-.3.5-.2.8-.4 1.2-.8.4-.4.6-.7.8-1.2.1-.4.3-.9.3-1.9.1-1 .1-1.3.1-4s0-3-.1-4c0-1-.2-1.5-.3-1.9a3.2 3.2 0 0 0-.8-1.2 3.2 3.2 0 0 0-1.2-.8c-.4-.1-.9-.3-1.9-.3-1-.1-1.3-.1-4-.1zm0 3.1a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2zm0 1.8a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6zm5.3-3.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z" /></svg>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 12, display: 'inline-flex' }}>
              <div style={{ width: 200, color: '#252525', fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '24px', wordWrap: 'break-word' }}>Top Category</div>
              <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
                <a href="#/shop?category=Chikankari" style={{ textDecoration: 'none', paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Chikankari</div>
                </a>
                <a href="#/shop" style={{ textDecoration: 'none', paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Coord sets</div>
                </a>
                <a href="#/shop?category=Kids%20Wear" style={{ textDecoration: 'none', paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Kids Wear </div>
                </a>
                <a href="#/shop" style={{ textDecoration: 'none', paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Single Long kurta</div>
                </a>
                <a href="#/shop" style={{ textDecoration: 'none', paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Short kurta</div>
                </a>
              </div>
            </div>
            <div style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 12, display: 'inline-flex' }}>
              <div style={{ width: 200, color: '#252525', fontSize: 16, fontFamily: 'Public Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '24px', wordWrap: 'break-word' }}>Quick links</div>
              <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>About Us</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Wishlist</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Track Order</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Customer Support</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Blog</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>FAQ</div>
                </div>
              </div>
            </div>
            <div style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 12, display: 'inline-flex' }}>
              <div style={{ width: 200, color: '#252525', fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '24px', wordWrap: 'break-word' }}>privacy policy</div>
              <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex' }}>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Request A Return</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Cancellation</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Shipping Policy</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Return &amp; Exchange Policy</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>Privacy Policy</div>
                </div>
                <div style={{ paddingTop: 6, paddingBottom: 6, justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex' }}>
                  <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '20px', wordWrap: 'break-word' }}>T&amp;C</div>
                </div>
              </div>
            </div>
            <div style={{ width: 290, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 24, display: 'inline-flex' }}>
              <div style={{ width: 200, color: '#252525', fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', textTransform: 'uppercase', lineHeight: '24px', wordWrap: 'break-word' }}>Contact US</div>
              <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex' }}>
                <div style={{ flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 4, display: 'flex' }}>
                  <div style={{ width: 312, color: '#77878F', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '20px', wordWrap: 'break-word' }}>Customer Supports:</div>
                  <div style={{ width: 312 }}><span style={{ color: '#252525', fontSize: 18, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '24px', wordWrap: 'break-word' }}> (+91) </span><span style={{ color: '#252525', fontSize: 18, fontFamily: 'Public Sans', fontWeight: '500', textDecoration: 'underline', lineHeight: '24px', wordWrap: 'break-word' }}>9529529719</span></div>
                </div>
                <div style={{ width: 294, color: '#ADB7BC', fontSize: 16, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '24px', wordWrap: 'break-word' }}>Bengaluru, Bengaluru , Karnataka, 560022</div>
                <div style={{ width: 312, color: '#252525', fontSize: 16, fontFamily: 'Public Sans', fontWeight: '500', lineHeight: '24px', wordWrap: 'break-word' }}>nick@gmail.com</div>
              </div>
            </div>
          </div>
        </div>
        <div className="wp-copy" style={{ alignSelf: 'stretch', paddingLeft: 80, paddingRight: 80, paddingTop: 16, paddingBottom: 16, background: '#191C1F', boxShadow: '0px 1px 0px #303639 inset', overflow: 'hidden', justifyContent: 'center', alignItems: 'center', display: 'inline-flex' }}>
          <div style={{ width: 1320, textAlign: 'center', color: '#ADB7BC', fontSize: 14, fontFamily: 'Public Sans', fontWeight: '400', lineHeight: '20px', wordWrap: 'break-word' }}>eCommerce  © 2021. Design by white zone media</div>
        </div>
      </div>
    </div>
  )
}
