export default function Features() {
  return (
    <>
      {/* promo + welcome offer */}
      <section className="offer section-in" style={{ animationDelay: '.5s' }}>
        <figure className="offer-banner">
          <img src="/offer-banner.jpg.png" alt="Festive 3-piece sets for special occasions" />
          <div className="offer-shade" />
          <div className="offer-copy">
            <span className="eyebrow">For moments that matter</span>
            <h2>Dress up.<br />Slow down.</h2>
            <p>Beautiful sets for your not-so-everyday plans.</p>
            <a className="barelink" href="#/shop?category=3-Piece%20Sets">
              Explore 3-piece sets
              <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          </div>
        </figure>
        <aside className="offer-news">
          <span className="ring" />
          <span className="eyebrow">A beautiful beginning</span>
          <h2>Hello,<br />10% off.</h2>
          <p>Your first Niknim order, a little sweeter. Subscribe to our newsletter for your welcome offer.</p>
          <a className="wlink" href="#newsletter">Shop now
            <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </aside>
      </section>

      {/* just arrived */}
      <section className="arrivals px section-in" id="arrivals" style={{ animationDelay: '.65s' }}>
        <div className="sec-head">
          <h2 className="arr-h2">Just arrived</h2>
          <a className="wlink" href="#arrivals">
            View all new arrivals
            <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
        <div className="arr-grid">
          <figure className="arr-hero">
            <video src="/arrive-hero.mp4" autoPlay loop muted playsInline />
          </figure>
          {[
            { title: 'The lilac Chikankari edit', img: '/arrive-lilac.png', swatch: '#B5A2C2' },
            { title: 'Everyday ivory', img: '/arrive-ivory.png', swatch: '#DDD6C5' },
            { title: 'A softer shade of rose', img: '/arrive-rose.png', swatch: '#D3ABAE' },
          ].map((a) => (
            <div className="acard" key={a.title}>
              <div className="amedia">
                <span className="atag">new arrivals</span>
                <img src={a.img} alt={a.title} />
              </div>
              <div>
                <h3>{a.title}</h3>
                <a className="more" href="#/shop?badge=NEW">Explore the new edit &rarr;</a>
              </div>
              <div className="apreview">
                <span className="swatch" style={{ background: a.swatch }} />
                <span>Illustrative style preview</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* story */}
      <section className="story section-in" style={{ animationDelay: '.8s' }}>
        <figure className="story-media">
          <img src="/story.png" alt="Close look at Chikankari embroidery" />
          <figcaption className="story-cap">
            <h3>Beauty is in the details.</h3>
            <span>A CLOSER LOOK AT CHIKANKARI</span>
          </figcaption>
        </figure>
        <div className="story-text">
          <span className="eyebrow">Our story · Since 2020</span>
          <h2>An old-world art.<br />A very modern<br />love affair.</h2>
          <p>Since 2020, Niknim Creation has been your trusted destination for stylish Chikankari collections for women.</p>
          <span className="rule" />
          <p>We are wholesalers &amp; retailers. Explore our Chikankari collection and find the pieces that feel like you.</p>
          <a className="wlink" href="#bestsellers">
            Discover Niknim
            <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
      </section>
    </>
  )
}
