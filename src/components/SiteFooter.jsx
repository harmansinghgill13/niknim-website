import { useState } from 'react'

export default function SiteFooter() {
  const [sent, setSent] = useState(false)
  return (
    <>
      {/* newsletter */}
      <section className="newsletter" id="newsletter">
        <img src="/footer-deco-1.png" alt="" aria-hidden="true" className="news-deco news-deco-l" />
        <img src="/footer-deco-2.png" alt="" aria-hidden="true" className="news-deco news-deco-r" />
        <div className="news-copy">
          <span className="tag">Niknim Journal</span>
          <h2>Get 10% off your first order</h2>
          <p>Subscribe to our newsletter for exclusive offers, new arrivals and fashion updates.</p>
        </div>
        <form className="sub-form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <input type="email" name="email" placeholder="Email address" aria-label="Email address" required />
          <button className="nbtn" type="submit">
            Subscribe
            <svg viewBox="0 0 20 20" fill="none"><path d="M3 10h13m-5-5 5 5-5 5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {sent && <span className="sub-ok" role="status">Thanks! 10% off code is on its way.</span>}
        </form>
      </section>

      {/* footer */}
      <footer className="sitefoot">
        <div className="foot-grid">
          <div className="f-brand">
            <a className="brand" href="/">
              <img src="/logo.png" alt="Niknim Creation logo" />
              <span>niknim creation</span>
            </a>
            <p>Since 2020, Niknim Creation has been your trusted destination for stylish Chikankari collections for women. We are wholesalers &amp; retailers, offering every-day elegance.</p>
            <div className="f-social">
              <span>Follow us:</span>
              <span className="sicons">
                <a href="#" aria-label="YouTube"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M15.3 4.6a2 2 0 0 0-1.4-1.4C12.7 2.8 8 2.8 8 2.8s-4.7 0-5.9.4A2 2 0 0 0 .7 4.6C.3 5.8.3 8 .3 8s0 2.2.4 3.4a2 2 0 0 0 1.4 1.4c1.2.4 5.9.4 5.9.4s4.7 0 5.9-.4a2 2 0 0 0 1.4-1.4c.4-1.2.4-3.4.4-3.4s0-2.2-.4-3.4ZM6.5 10.4V5.6L10.5 8l-4 2.4Z" /></svg></a>
                <a href="#" aria-label="Instagram"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.4c2.1 0 2.4 0 3.2.05a4.4 4.4 0 0 1 1.5.28 2.7 2.7 0 0 1 1.55 1.55 4.4 4.4 0 0 1 .25 1.5C14.6 6 14.6 6.3 14.6 7.4v1.2c0 1.1 0 1.4-.05 2.2a4.4 4.4 0 0 1-.28 1.5 2.7 2.7 0 0 1-1.55 1.55 4.4 4.4 0 0 1-1.5.27c-.8.05-1.1.05-3.2.05s-2.4 0-3.2-.05a4.4 4.4 0 0 1-1.5-.28 2.7 2.7 0 0 1-1.55-1.55 4.4 4.4 0 0 1-.28-1.5C1.4 10 1.4 9.7 1.4 8.6V7.4c0-1.1 0-1.4.05-2.2a4.4 4.4 0 0 1 .28-1.5A2.7 2.7 0 0 1 3.28 1.7a4.4 4.4 0 0 1 1.5-.25C5.6 1.4 5.9 1.4 8 1.4ZM8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Zm0 1.4a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm2.9-2.3a.65.65 0 1 0 0 1.3.65.65 0 0 0 0-1.3Z" /></svg></a>
                <a href="#" aria-label="X"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M12.4 1h2.3L9.7 6.7 15.6 15h-4.7L7.3 10.4 3.2 15H.9l5.3-6.1L.4 1h4.8l3.2 4.2L12.4 1Zm-.8 12.6h1.3L4.4 2.3H3l8.6 11.3Z" /></svg></a>
                <a href="#" aria-label="Facebook"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M9.3 16V9h2.3l.4-2.7H9.3V4.6c0-.8.3-1.3 1.4-1.3h1.4V.9C11.9.85 11 .8 10 .8 7.9.8 6.5 2 6.5 4.3v2H4.2V9h2.3v7h2.8Z" /></svg></a>
                <a href="#" aria-label="WhatsApp"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 .8A7.2 7.2 0 0 0 1.2 11.4L.5 15.5l4.2-1.1A7.2 7.2 0 1 0 8 .8Zm4.1 10.1c-.2.5-1 .9-1.4 1-.4 0-.9 0-1.5-.3a10 10 0 0 1-4.5-4c-.3-.6-.5-1.1-.5-1.6 0-.4.3-1 .5-1.3.2-.2.4-.3.6-.3h.4c.2 0 .3.1.5.4l.7 1.5c.1.2 0 .4-.1.5l-.3.4c-.1.1-.2.3-.1.5a7 7 0 0 0 3 3c.2.1.4.1.5-.1l.5-.5c.1-.2.3-.2.5-.2l1.4.7c.2.1.3.2.3.4s0 .7-.5.5Z" /></svg></a>
                <a href="#" aria-label="Pinterest"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0a8 8 0 0 0-3 15.4c0-.6 0-1.4.2-2l.8-3.2s-.2-.4-.2-1c0-.9.5-1.6 1.2-1.6.6 0 .9.4.9 1 0 .6-.4 1.4-.6 2.2-.1.6.3 1 .9 1 1 0 1.8-1.1 1.8-2.7 0-1.4-1-2.4-2.5-2.4A2.9 2.9 0 0 0 4.4 9c0 .7.3 1.4.6 1.8l.1.4-.3 1.2c0 .2-.1.2-.3.1a3.9 3.9 0 0 1-1.7-3.3c0-2.4 1.7-4.6 5-4.6 2.6 0 4.6 1.9 4.6 4.4 0 2.6-1.6 4.7-4 4.7-.8 0-1.5-.4-1.7-.9l-.5 1.8c-.2.7-.6 1.5-1 2A8 8 0 1 0 8 0Z" /></svg></a>
              </span>
            </div>
          </div>

          <div className="f-col">
            <h4>Top Category</h4>
            <ul>
              <li><a href="#/shop?category=Chikankari">Chikankari</a></li>
              <li><a href="#/shop?category=Co-ord%20Sets">Coord sets</a></li>
              <li><a href="#/shop?category=Kids%20Wear">Kids Wear</a></li>
              <li><a href="#/shop?category=Kurtis">Single Long kurta</a></li>
              <li><a href="#/shop?category=Short%20Kurta">Short kurta</a></li>
            </ul>
          </div>
          <div className="f-col">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#/about">About Us</a></li>
              <li><a href="#/wishlist">Wishlist</a></li>
              <li><a href="#">Track Order</a></li>
              <li><a href="#">Customer Support</a></li>
              <li><a href="#journal">Blog</a></li>
              <li><a href="#">FAQ</a></li>
            </ul>
          </div>
          <div className="f-col">
            <h4>Policies</h4>
            <ul>
              <li><a href="#">Request a Return</a></li>
              <li><a href="#">Cancellation</a></li>
              <li><a href="#">Shipping Policy</a></li>
              <li><a href="#">Return &amp; Exchange Policy</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">T&amp;C</a></li>
            </ul>
          </div>
          <div className="f-contact f-col">
            <h4>Contact Us</h4>
            <div>
              <p className="cl">Customer Supports:</p>
              <p className="phone">(+91) <a href="tel:+919529529719"><u>9529529719</u></a></p>
            </div>
            <p className="addr">Bengaluru, Bengaluru, Karnataka, 560022</p>
            <p className="mail"><a href="mailto:nick@gmail.com">nick@gmail.com</a></p>
          </div>
        </div>
        <div className="copybar">Niknim Creation &copy; 2025. Design by white zone media</div>
      </footer>
    </>
  )
}
