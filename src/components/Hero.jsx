import { useState } from 'react'

const SLIDES = [
  {
    eyebrow: 'The Chikankari edit',
    title: <span>A little poetry,<br />every day.</span>,
    text: 'Delicate details. Effortless silhouettes. Discover Chikankari that feels as beautiful as the everyday moments you wear it in.',
    cta: 'Explore Chikankari',
    href: '#bestsellers',
    img: '/hero-1.png',
    alt: 'Woman wearing a Chikankari kurta — the hero look of the season',
  },
  {
    eyebrow: 'Co-ords for everything',
    title: <span>Match. Then go.</span>,
    text: 'Co-ord sets that take you from quick errands to long lunches. Soft cotton, clean lines, zero effort.',
    cta: 'Shop co-ord sets',
    href: '#categories',
    img: 'https://placehold.co/874x620/D94FA3/FFFDF8?text=Co-ord+Sets',
    alt: 'Co-ord set campaign',
  },
  {
    eyebrow: 'Festive 3-piece sets',
    title: <span>Slow. Shine.<br />Sparkle.</span>,
    text: 'Thread work and dupattas for the not-so-everyday plans. Made to be photographed, made to be loved.',
    cta: 'Explore festive sets',
    href: '#occasions',
    img: 'https://placehold.co/874x620/8D3955/FFFDF8?text=Festive',
    alt: 'Festive 3-piece set campaign',
  },
]

const WLink = ({ label }) => (
  <a className="wlink" href="#">
    {label}
    <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </a>
)

export default function Hero() {
  const [slide, setSlide] = useState(0)
  const s = SLIDES[slide]

  return (
    <section className="hero section-in" style={{ animationDelay: '0s' }}>
      <div className="hero-copy">
        <div key={`t${slide}`} className="hero-swap hero-swap-text">
          <span className="eyebrow">{s.eyebrow}</span>
          <h1>{s.title}</h1>
          <div className="lead">
            <p>{s.text}</p>
            <a className="btn btn-primary" href={s.href}>
              {s.cta}
              <svg viewBox="0 0 20 20" fill="none"><path d="M11.5 4.5 16 10l-4.5 5.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          </div>
        </div>
        <div className="pager">
          <div className="pcount">
            <span className={`pnum on`}>{`0${slide + 1}`}</span>
            <span className="pline" />
            <span className="pnum">03</span>
          </div>
          <div className="parrows">
            <button className="parr" aria-label="Previous slide" onClick={() => setSlide((x) => (x + SLIDES.length - 1) % SLIDES.length)}>
              <svg viewBox="0 0 24 24" fill="none"><path d="M13 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button className="parr" aria-label="Next slide" onClick={() => setSlide((x) => (x + 1) % SLIDES.length)}>
              <svg viewBox="0 0 24 24" fill="none"><path d="M11 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </div>
      <div className="hero-media">
        <img key={`i${slide}`} className="hero-swap" src={s.img} alt={s.alt} />
        <div className="hero-cap">
          <span>THE ART OF EVERYDAY DRESSING</span>
          <span className="dots">
            {SLIDES.map((_, i) => (
              <button key={i} type="button" className="dotbtn" aria-label={`Go to slide ${i + 1}`} onClick={() => setSlide(i)}>
                <i className={slide === i ? 'on' : undefined} />
              </button>
            ))}
          </span>
        </div>
      </div>
    </section>
  )
}
