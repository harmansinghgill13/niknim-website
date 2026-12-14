import { useState, useEffect } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import Login from './Login.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { useCart } from '../lib/CartContext.jsx'

export default function Header() {
  const { user } = useAuth()
  const { items, itemCount, total, removeItem, setQty, toast, setToast } = useCart()
  const [authOpen, setAuthOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const [wishlist, setWishlist] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('niknim_wishlist') || '[]')) } catch { return new Set() }
  })
  const [products, setProducts] = useState(null)

  useEffect(() => {
    const un = onSnapshot(query(collection(db, 'products'), where('status', '==', 'published')), (s) => {
      setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    }, () => setProducts([]))
    return un
  }, [])

  const results = products ? products.filter((p) => {
    const q = searchQ.toLowerCase()
    return !q || String(p.name || '').toLowerCase().includes(q) || String(p.category || '').toLowerCase().includes(q)
  }).slice(0, 8) : []

  const isWish = (id) => wishlist.has(id)

  return (
    <>
      {/* top utility bar */}
      <div className="topbar px">
        <div className="tb-left">
          <span>Free shipping on orders above 599</span>
          <span className="sep" />
          <span>Easy 7-Day Return</span>
          <span className="sep" />
          <span>COD Available</span>
        </div>
        <div className="tb-right">
          <a href="#">Track Order</a>
          <span className="sep" />
          <a href="#">Find a Store</a>
        </div>
      </div>

      {/* header */}
      <header className="mainnav px">
        <a className="brand" href="#/">
          <img src="/logo.png" alt="Niknim Creation logo" />
          <span>niknim creation</span>
        </a>
        <nav className="navlinks">
          <a href="#/">Home</a>
          <a href="#/about">About</a>
          <a href="#/shop?badge=NEW">New Arrivals</a>
          <a href="#/shop">Women</a>
          <a href="#/shop?category=Kids%20Wear">Kids</a>
          <a href="#/shop">Shop</a>
        </nav>
        <div className="navicons">
          <button className="nicon hamb" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>
          <button className="nicon" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.5" /><path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
          <button className="nicon" aria-label={`Cart, ${itemCount} items`} onClick={() => { window.history.pushState(null, '', '/cart'); window.dispatchEvent(new PopStateEvent('popstate')) }}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M4.5 7h13l1.3 10.2A2.5 2.5 0 0 1 16.3 20H7.7a2.5 2.5 0 0 1-2.5-2.8L4.5 7Z" stroke="currentColor" strokeWidth="1.7" /><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9" stroke="currentColor" strokeWidth="1.7" /></svg>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </button>
          <button className="nicon" aria-label="Wishlist" onClick={() => { window.history.pushState(null, '', '/wishlist'); window.dispatchEvent(new PopStateEvent('popstate')) }}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M12 19s-6.5-4.3-8.3-8A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 20.3 11c-1.8 3.7-8.3 8-8.3 8Z" stroke={isWish('wish') ? 'var(--pink)' : 'currentColor'} strokeWidth="1.7" fill={isWish('wish') ? 'var(--pink)' : 'none'} /></svg>
          </button>
          <button className="nicon" aria-label={user ? `Account, ${user.displayName || user.email}` : 'Sign in'} onClick={() => setAuthOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.8" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="currentColor" strokeWidth="1.8" /></svg>
            {user && <span className="user-dot" />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobmenu" onClick={() => setMenuOpen(false)}>
          <div className="mobmenu-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobmenu-head">
              <span>Menu</span>
              <button type="button" className="nicon" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              </button>
            </div>
            <a href="#/" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#/about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#/shop?badge=NEW" onClick={() => setMenuOpen(false)}>New Arrivals</a>
            <a href="#/shop" onClick={() => setMenuOpen(false)}>Women</a>
            <a href="#/shop?category=Kids%20Wear" onClick={() => setMenuOpen(false)}>Kids</a>
            <a href="#/shop" onClick={() => setMenuOpen(false)}>Shop</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setMenuOpen(false); setSearchOpen(true) }}>Search</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setMenuOpen(false); setAuthOpen(true) }}>{user ? 'My Account' : 'Sign in'}</a>
          </div>
        </div>
      )}

      {authOpen && <Login onClose={() => setAuthOpen(false)} />}

      {toast && (
        <div className="auth-overlay" style={{ justifyContent: 'center', alignItems: 'flex-start', paddingTop: 44, zIndex: 250, background: 'transparent' }} onClick={() => setToast(null)}>
          <div className="auth-card" style={{ maxWidth: 420, background: '#171717', color: '#fff', border: '1px solid var(--line)', padding: 16 }} onClick={(e) => e.stopPropagation()}>
            {toast}
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => { setToast(null); setCartOpen(true) }} style={{ flex: 1 }}>Go to cart</button>
              <button className="auth-x" style={{ color: '#fff', flex: 0, padding: '0 10px' }} onClick={() => setToast(null)}>×</button>
            </div>
          </div>
        </div>
      )}

      {/* search overlay */}
      {searchOpen && (
        <div className="auth-overlay" onClick={() => setSearchOpen(false)}>
          <div className="auth-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560, width: '92vw', padding: 28 }}>
            <button type="button" className="auth-x" aria-label="Close search" onClick={() => setSearchOpen(false)}>×</button>
            <h3>Search Niknim</h3>
            <input type="text" autoFocus placeholder="e.g. ivory kurta, co-ord set" style={{ width: '100%', height: 44, padding: '0 14px', border: '1px solid var(--line)', borderRadius: 4, background: '#fff', font: '400 14px Public Sans', marginBottom: 16 }} onChange={(e) => setSearchQ(e.target.value)} />
            <p className="auth-sub">Type a product name. Results update as you type.</p>
            {results.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {results.map((p) => (
                  <a key={p.id} href={`#/product/${p.slug}`} onClick={() => setSearchOpen(false)} style={{ display: 'block', padding: '8px 0', fontSize: 14, color: 'var(--ink)', borderBottom: '1px solid var(--line2)' }}>{p.name}</a>
                ))}
              </div>
            )}
            {products !== null && results.length === 0 && searchQ && <p className="auth-sub">No matches.</p>}
            <div style={{ marginTop: 12 }}><a className="wlink" href="#/shop" onClick={() => setSearchOpen(false)}>Browse all in shop</a></div>
          </div>
        </div>
      )}

      {/* cart drawer */}
      {cartOpen && (
        <div className="auth-overlay" onClick={() => setCartOpen(false)}>
          <div className="auth-card" onClick={(e) => e.stopPropagation()} style={{ width: 420, maxWidth: '92vw', padding: 28 }}>
            <button type="button" className="auth-x" aria-label="Close cart" onClick={() => setCartOpen(false)}>×</button>
            <h3>Your cart <span style={{ fontWeight: 400, fontSize: 14, color: 'var(--body)' }}>({itemCount})</span></h3>
            {items.length === 0 ? (
              <p className="auth-sub">Your cart is empty.</p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20, maxHeight: 420, overflowY: 'auto' }}>
                  {items.map((it) => (
                    <div key={it.id} style={{ display: 'flex', gap: 12, alignItems: 'center', borderBottom: '1px solid var(--line2)', paddingBottom: 10 }}>
                      <img src={it.img || it.imgs?.[0] || '/product-1.png'} alt={it.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--body)', marginTop: 2 }}>₹{String(it.discountPrice || it.price || '').replace(/[₹,]/g, '')}</div>
                        {[it.color, it.size].filter(Boolean).join(' · ') && <div style={{ fontSize: 11, color: 'var(--body)', marginTop: 2 }}>{[it.color, it.size].filter(Boolean).join(' · ')}</div>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button type="button" onClick={() => setQty(it.id, it.qty - 1)} style={{ width: 28, height: 28, border: '1px solid var(--line)', borderRadius: 4, background: '#fff', cursor: 'pointer' }}>-</button>
                        <span style={{ width: 24, textAlign: 'center', fontSize: 12 }}>{it.qty}</span>
                        <button type="button" onClick={() => setQty(it.id, it.qty + 1)} style={{ width: 28, height: 28, border: '1px solid var(--line)', borderRadius: 4, background: '#fff', cursor: 'pointer' }}>+</button>
                        <button type="button" onClick={() => removeItem(it.id)} style={{ background: 'none', border: 0, color: '#B3261E', cursor: 'pointer', fontSize: 12, marginLeft: 10 }}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 15, marginBottom: 14 }}>
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <a href="#/cart" onClick={() => setCartOpen(false)} style={{ font: '600 13px "Public Sans",sans-serif', color: 'var(--pink, #D94FA3)', textDecoration: 'none' }}>View full cart &rarr;</a>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { setCartOpen(false); setAuthOpen(true) }}>Proceed to checkout</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
