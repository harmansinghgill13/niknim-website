const PHILOSOPHY_POINTS = [
  'Curated collections that blend heritage techniques with modern styling.',
  'Pieces designed to be easy to wear, easy to pair, and easy to love.',
  'A customer-first approach that makes shopping with us simple, reliable, and personal.',
]

const PILLARS = [
  {
    title: 'Craft',
    text: 'We celebrate the beauty of traditional techniques while making them feel fresh and relevant for everyday life.',
  },
  {
    title: 'Comfort',
    text: 'Every piece is designed to move with you, so you can dress with confidence and stay comfortable all day.',
  },
  {
    title: 'Community',
    text: 'We are built on the trust of our customers and the care of our team, which is why we stay close to every order and every conversation.',
  },
]

const TEAM_POINTS = [
  'A small, close-knit team that stays involved in every stage of the brand.',
  'A shared commitment to quality, comfort, and customer care.',
  'A brand built on trust, reliability, and a love for beautiful everyday wear.',
]

export default function About() {
  return (
    <div className="about-page">
      {/* Hero Banner */}
      <section className="about-hero" aria-label="About Us Hero">
        <h1 className="sr-only">About Us — Niknim Creation</h1>
        <img src="/about-hero.png" alt="About us — Home / Page / About Us" className="about-hero-img" />
      </section>

      {/* Main Content */}
      <section className="about-wrap">
        <div className="about-container">
          {/* Philosophy + Pillars */}
          <div className="about-top-grid">
            <article className="about-card-main">
              <div className="about-card-head">
                <h2>A brand rooted in craft and comfort</h2>
                <p>
                  We believe that the best pieces are the ones you want to wear again and again. That’s why we focus
                  on timeless silhouettes, breathable fabrics, and thoughtful details that make every kurta feel like a
                  trusted favorite.
                </p>
              </div>
              <ol className="about-num-list">
                {PHILOSOPHY_POINTS.map((item, i) => (
                  <li key={item}>
                    <span className="about-num">{i + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </article>

            <div className="about-pillars">
              {PILLARS.map((pillar) => (
                <article key={pillar.title} className="about-pillar-card">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </article>
              ))}
            </div>
          </div>

          {/* Meet the Team */}
          <div className="about-team-row">
            <div className="about-team-media">
              <img src="/about-team.png" alt="Meet the team behind Niknim Creation" />
            </div>
            <div className="about-team-copy">
              <h2>Meet the team behind the brand</h2>
              <p>
                Niknim Creation was founded by a small team passionate about making heritage fashion feel modern,
                accessible, and personal. From sourcing to styling, we work closely together to create collections that
                feel authentic, wearable, and true to our roots.
              </p>
              <ol className="about-num-list">
                {TEAM_POINTS.map((item, i) => (
                  <li key={item}>
                    <span className="about-num">{i + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Info Cards */}
          <div className="about-info-grid">
            <article className="about-info-card">
              <h3>Customer Support</h3>
              <p>Our team is here to help with sizing, orders, returns, and styling questions.</p>
              <a className="about-info-val" href="tel:+919529529719">(+91) 9529529719</a>
            </article>

            <article className="about-info-card">
              <h3>Store Location</h3>
              <p>Bengaluru, Bengaluru, Karnataka, 560022</p>
              <a className="about-info-val" href="mailto:nick@gmail.com">nick@gmail.com</a>
            </article>

            <article className="about-info-card">
              <h3>Follow Us</h3>
              <p>Stay updated on new arrivals, styling tips, and behind-the-scenes stories.</p>
              <div className="about-socials">
                <a href="#" aria-label="YouTube"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M15.3 4.6a2 2 0 0 0-1.4-1.4C12.7 2.8 8 2.8 8 2.8s-4.7 0-5.9.4A2 2 0 0 0 .7 4.6C.3 5.8.3 8 .3 8s0 2.2.4 3.4a2 2 0 0 0 1.4 1.4c1.2.4 5.9.4 5.9.4s4.7 0 5.9-.4a2 2 0 0 0 1.4-1.4c.4-1.2.4-3.4.4-3.4s0-2.2-.4-3.4ZM6.5 10.4V5.6L10.5 8l-4 2.4Z" /></svg></a>
                <a href="#" aria-label="Instagram"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.4c2.1 0 2.4 0 3.2.05a4.4 4.4 0 0 1 1.5.28 2.7 2.7 0 0 1 1.55 1.55 4.4 4.4 0 0 1 .25 1.5C14.6 6 14.6 6.3 14.6 7.4v1.2c0 1.1 0 1.4-.05 2.2a4.4 4.4 0 0 1-.28 1.5 2.7 2.7 0 0 1-1.55 1.55 4.4 4.4 0 0 1-1.5.27c-.8.05-1.1.05-3.2.05s-2.4 0-3.2-.05a4.4 4.4 0 0 1-1.5-.28 2.7 2.7 0 0 1-1.55-1.55 4.4 4.4 0 0 1-.28-1.5C1.4 10 1.4 9.7 1.4 8.6V7.4c0-1.1 0-1.4.05-2.2a4.4 4.4 0 0 1 .28-1.5A2.7 2.7 0 0 1 3.28 1.7a4.4 4.4 0 0 1 1.5-.25C5.6 1.4 5.9 1.4 8 1.4ZM8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Zm0 1.4a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm2.9-2.3a.65.65 0 1 0 0 1.3.65.65 0 0 0 0-1.3Z" /></svg></a>
                <a href="#" aria-label="X"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M12.4 1h2.3L9.7 6.7 15.6 15h-4.7L7.3 10.4 3.2 15H.9l5.3-6.1L.4 1h4.8l3.2 4.2L12.4 1Zm-.8 12.6h1.3L4.4 2.3H3l8.6 11.3Z" /></svg></a>
                <a href="#" aria-label="Facebook"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M9.3 16V9h2.3l.4-2.7H9.3V4.6c0-.8.3-1.3 1.4-1.3h1.4V.9C11.9.85 11 .8 10 .8 7.9.8 6.5 2 6.5 4.3v2H4.2V9h2.3v7h2.8Z" /></svg></a>
                <a href="#" aria-label="WhatsApp"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 .8A7.2 7.2 0 0 0 1.2 11.4L.5 15.5l4.2-1.1A7.2 7.2 0 1 0 8 .8Zm4.1 10.1c-.2.5-1 .9-1.4 1-.4 0-.9 0-1.5-.3a10 10 0 0 1-4.5-4c-.3-.6-.5-1.1-.5-1.6 0-.4.3-1 .5-1.3.2-.2.4-.3.6-.3h.4c.2 0 .3.1.5.4l.7 1.5c.1.2 0 .4-.1.5l-.3.4c-.1.1-.2.3-.1.5a7 7 0 0 0 3 3c.2.1.4.1.5-.1l.5-.5c.1-.2.3-.2.5-.2l1.4.7c.2.1.3.2.3.4s0 .7-.5.5Z" /></svg></a>
                <a href="#" aria-label="Pinterest"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0a8 8 0 0 0-3 15.4c0-.6 0-1.4.2-2l.8-3.2s-.2-.4-.2-1c0-.9.5-1.6 1.2-1.6.6 0 .9.4.9 1 0 .6-.4 1.4-.6 2.2-.1.6.3 1 .9 1 1 0 1.8-1.1 1.8-2.7 0-1.4-1-2.4-2.5-2.4A2.9 2.9 0 0 0 4.4 9c0 .7.3 1.4.6 1.8l.1.4-.3 1.2c0 .2-.1.2-.3.1a3.9 3.9 0 0 1-1.7-3.3c0-2.4 1.7-4.6 5-4.6 2.6 0 4.6 1.9 4.6 4.4 0 2.6-1.6 4.7-4 4.7-.8 0-1.5-.4-1.7-.9l-.5 1.8c-.2.7-.6 1.5-1 2A8 8 0 1 0 8 0Z" /></svg></a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="about-cta">
        <div className="about-cta-inner">
          <span className="about-cta-tag">GET STARTED</span>
          <h2>Meet the team behind the brand</h2>
          <p>
            Niknim Creation was founded by a small team passionate about making heritage fashion feel modern,
            accessible, and personal. From sourcing to styling, we work closely together to create collections that
            feel authentic, wearable, and true to our roots.
          </p>
          <a className="about-cta-btn" href="#/shop">
            <span>DISCOVER MORE</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </section>
    </div>
  )
}
