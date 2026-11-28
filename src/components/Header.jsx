import { useState } from 'react'
import Login from './Login.jsx'
import { useAuth } from '../lib/AuthContext.jsx'

export default function Header() {
  const { user } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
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
        <a className="brand" href="/">
          <img src="/logo.png" alt="Niknim Creation logo" />
          <span>niknim creation</span>
        </a>
        <nav className="navlinks">
          <a href="/">Home</a>
          <a href="#">About</a>
          <a href="#arrivals">New Arrivals</a>
          <a href="#">Women</a>
          <a href="#">Kids</a>
          <a href="#bestsellers">Shop</a>
        </nav>
        <div className="navicons">
          <button className="nicon" aria-label="Search">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.5" /><path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
          <button className="nicon" aria-label="Cart, 2 items">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4.5 7h13l1.3 10.2A2.5 2.5 0 0 1 16.3 20H7.7a2.5 2.5 0 0 1-2.5-2.8L4.5 7Z" stroke="currentColor" strokeWidth="1.7" /><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9" stroke="currentColor" strokeWidth="1.7" /></svg>
            <span className="cart-badge">2</span>
          </button>
          <button className="nicon" aria-label="Wishlist">
            <svg viewBox="0 0 24 24" fill="none"><path d="M12 19s-6.5-4.3-8.3-8A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 20.3 11c-1.8 3.7-8.3 8-8.3 8Z" stroke="currentColor" strokeWidth="1.7" /></svg>
          </button>
          <button className="nicon" aria-label={user ? `Account, ${user.displayName || user.email}` : 'Sign in'} onClick={() => setAuthOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.8" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="currentColor" strokeWidth="1.8" /></svg>
            {user && <span className="user-dot" />}
          </button>
        </div>
      </header>
      {authOpen && <Login onClose={() => setAuthOpen(false)} />}
    </>
  )
}
