import { useState } from 'react'
import { useCart } from '../lib/CartContext.jsx'
import Login from './Login.jsx'

const money = (v) => Number(String(v == null ? 0 : v).replace(/[₹,]/g, '')) || 0

const COLS = '1fr 100px 150px 130px 120px 70px'

const cellHead = {
  color: '#475156', fontSize: 12, fontFamily: 'Public Sans', fontWeight: 500, textTransform: 'uppercase', lineHeight: '18px',
}

export default function CartPage() {
  const { items, itemCount, total, removeItem, setQty } = useCart()
  const [authOpen, setAuthOpen] = useState(false)

  return (
    <div className="cartpage" style={{ width: '100%', maxWidth: 1440, margin: '0 auto', background: '#fff' }}>
      <style>{`
        .cartpage .cp-sec{padding-left:80px;padding-right:80px;padding-top:70px;padding-bottom:70px}
        .cartpage .cp-crumb{height:70px;padding-left:80px;padding-right:80px;background:var(--Light-Pink-Main-Sections,#FFF2F8);display:flex;align-items:center;gap:8px}
        .cartpage .cp-scroll{overflow-x:auto}
        .cartpage .cp-inner{min-width:900px}
        .cartpage .cp-row{display:grid;grid-template-columns:${COLS};gap:16px;align-items:center;padding:16px 24px}
        .cartpage .cp-head{background:#F2F4F5;outline:1px var(--Light-Pink-Main-Sections,#FFF2F8);outline-offset:-1px}
        @media (max-width:760px){
          .cartpage .cp-sec{padding-left:16px!important;padding-right:16px!important;padding-top:32px!important;padding-bottom:32px!important}
          .cartpage .cp-crumb{height:auto!important;min-height:70px;padding-left:20px!important;padding-right:20px!important}
        }
      `}</style>

      <div className="cp-crumb">
        <svg viewBox="0 0 24 24" fill="none" style={{ width: 18, height: 18, color: 'var(--Primary, #D94FA3)' }}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        <a href="#/" style={{ textDecoration: 'none', color: '#5F6C72', fontSize: 14, fontFamily: 'Public Sans', lineHeight: '20px' }}>Home</a>
        <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12, color: '#929FA5' }}><path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ color: 'var(--Primary, #D94FA3)', fontSize: 14, fontFamily: 'Public Sans', lineHeight: '20px' }}>Cart</div>
      </div>

      <div className="cp-sec">
        <div style={{ background: '#fff', borderRadius: 4, outline: '1px #E4E7E9 solid', outlineOffset: '-1px' }}>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: 'var(--header-section, #7B2943)', fontSize: 18, fontFamily: 'Cormorant Garamond', fontWeight: 500, lineHeight: '24px' }}>Cart</div>
            <div style={{ color: '#929FA5', fontSize: 14, fontFamily: 'Public Sans' }}>{itemCount} item{itemCount === 1 ? '' : 's'}</div>
          </div>

          {items.length === 0 ? (
            <div style={{ padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, borderTop: '1px solid var(--line2, #E4E7E9)' }}>
              <div style={{ color: '#475156', fontSize: 14, fontFamily: 'Public Sans', lineHeight: '20px' }}>Your cart is empty.</div>
              <a href="#/shop" style={{ color: 'var(--Primary, #D94FA3)', fontSize: 14, fontFamily: 'Public Sans', fontWeight: 600, lineHeight: '20px' }}>Browse Shop</a>
            </div>
          ) : (
            <>
              <div className="cp-scroll">
                <div className="cp-inner">
                  <div className="cp-row cp-head">
                    <div style={cellHead}>Products</div>
                    <div style={cellHead}>Price</div>
                    <div style={cellHead}>Quantity</div>
                    <div style={cellHead}>Stock Status</div>
                    <div style={cellHead}>Subtotal</div>
                    <div style={cellHead} />
                  </div>
                  {items.map((it) => {
                    const price = money(it.discountPrice || it.price)
                    const variant = [it.color, it.size].filter(Boolean).join(' · ')
                    const out = it.stock === 'out'
                    const link = it.slug ? `#/product/${it.slug}` : null
                    const media = (
                      <>
                        <img src={it.img || it.imgs?.[0] || '/product-1.png'} alt={it.name} style={{ width: 72, height: 72, borderRadius: 2, objectFit: 'cover', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ color: '#475156', fontSize: 14, fontFamily: 'Public Sans', lineHeight: '20px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.name}</div>
                          {variant && <div style={{ color: '#929FA5', fontSize: 12, fontFamily: 'Public Sans', lineHeight: '18px', marginTop: 2 }}>{variant}</div>}
                        </div>
                      </>
                    )
                    return (
                      <div key={it.id} className="cp-row" style={{ borderTop: '1px solid var(--line2, #E4E7E9)' }}>
                        {link ? (
                          <a href={link} style={{ display: 'flex', alignItems: 'center', gap: 16, textDecoration: 'none', minWidth: 0 }}>{media}</a>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>{media}</div>
                        )}
                        <div style={{ color: '#191C1F', fontSize: 14, fontFamily: 'Public Sans', fontWeight: 500 }}>₹{price}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button type="button" aria-label={`Decrease quantity of ${it.name}`} disabled={it.qty <= 1} onClick={() => setQty(it.id, it.qty - 1)}
                            style={{ width: 32, height: 32, border: '1px solid var(--line, #E3E3E3)', borderRadius: 4, background: '#fff', cursor: it.qty <= 1 ? 'not-allowed' : 'pointer', fontSize: 16, lineHeight: 1, opacity: it.qty <= 1 ? 0.5 : 1 }}>−</button>
                          <span style={{ minWidth: 24, textAlign: 'center', color: '#191C1F', fontSize: 14, fontFamily: 'Public Sans', fontWeight: 500 }}>{it.qty}</span>
                          <button type="button" aria-label={`Increase quantity of ${it.name}`} onClick={() => setQty(it.id, it.qty + 1)}
                            style={{ width: 32, height: 32, border: '1px solid var(--line, #E3E3E3)', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>+</button>
                        </div>
                        <div style={{ color: out ? '#EE5858' : it.stock === 'low' ? '#C77700' : '#2DB224', fontSize: 14, fontFamily: 'Public Sans', fontWeight: 600 }}>
                          {out ? 'OUT OF STOCK' : it.stock === 'low' ? 'LOW STOCK' : 'IN STOCK'}
                        </div>
                        <div style={{ color: '#191C1F', fontSize: 14, fontFamily: 'Public Sans', fontWeight: 500 }}>₹{price * (it.qty || 1)}</div>
                        <button type="button" aria-label={`Remove ${it.name} from cart`} onClick={() => removeItem(it.id)}
                          style={{ width: 24, height: 24, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}>
                          <svg viewBox="0 0 24 24" fill="none" style={{ width: 24, height: 24 }}><circle cx="12" cy="12" r="9" stroke="#929FA5" strokeWidth="1.5" /><path d="m9 9 6 6M15 9l-6 6" stroke="#929FA5" strokeWidth="1.5" strokeLinecap="round" /></svg>
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderTop: '1px solid var(--line2, #E4E7E9)' }}>
                <a className="btn-outline" href="#/shop" style={{ minHeight: 44 }}>Continue shopping</a>
                <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
                    <span style={{ color: '#475156', fontSize: 14, fontFamily: 'Public Sans', textTransform: 'uppercase' }}>Total</span>
                    <span style={{ color: 'var(--header-section, #7B2943)', fontSize: 22, fontFamily: 'Public Sans', fontWeight: 700 }}>₹{total}</span>
                  </div>
                  <button className="btn btn-primary" onClick={() => setAuthOpen(true)}>Proceed to checkout</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {authOpen && <Login onClose={() => setAuthOpen(false)} />}
    </div>
  )
}
