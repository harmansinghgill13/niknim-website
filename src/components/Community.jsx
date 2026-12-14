import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../lib/firebase.js'

const REVIEWERS = [
  { name: 'Priya Sharma', when: '2 days ago', score: '5.0', text: 'The Chikankari kurta set is even prettier in person. Soft cotton, neat hand embroidery — I got compliments the very first day I wore it.', bg: '#F3C1DA', skin: '#F6C99F', hair: '#3B2B2B', style: 0, shirt: '#7B2943' },
  { name: 'Ananya Iyer', when: '4 days ago', score: '4.9', text: 'Ordered the lilac co-ord set. Fits true to size, fabric breathes in this heat, and the stitching is flawless. Will order again!', bg: '#E8B9CF', skin: '#EDB98A', hair: '#20242B', style: 1, shirt: '#D94FA3' },
  { name: 'Meera Nair', when: '1 week ago', score: '5.0', text: 'Beautiful shadow-work kurti, perfect for office wear. Delivery was two days early. Niknim is now my go-to for ethnic wear.', bg: '#D3ABAE', skin: '#D99873', hair: '#5A3A22', style: 2, shirt: '#8D3955' },
  { name: 'Sana Qureshi', when: '1 week ago', score: '5.0', text: 'The rose 3-piece set is stunning — dupatta, kurta and palazzo all match perfectly. Felt like festive wear worth double the price.', bg: '#C88BB0', skin: '#F1C7A3', hair: '#3B2B2B', style: 3, shirt: '#B8327F' },
  { name: 'Daniel Carter', when: '1 days ago', score: '5.0', text: 'Bought for my wife — the embroidery quality genuinely surprised me. Packaging, fit, everything felt premium. Highly recommended.', bg: '#F3C1DA', skin: '#F6C99F', hair: '#20242B', style: 2, shirt: '#55A02D' },
  { name: 'Kavya Reddy', when: '2 weeks ago', score: '4.8', text: 'Kids frock set is adorable and survived the first wash perfectly. Customer support answered my size question within minutes.', bg: '#E8B9CF', skin: '#C68642', hair: '#3B2B2B', style: 0, shirt: '#D94FA3' },
  { name: 'Isha Kapoor', when: '2 weeks ago', score: '5.0', text: 'Ivory short kurta is my new everyday favourite. Elegant, light, and the chikankari detail is lovely up close.', bg: '#D3ABAE', skin: '#F6C99F', hair: '#6B4423', style: 1, shirt: '#7B2943' },
  { name: 'Neha Gupta', when: '3 weeks ago', score: '4.9', text: 'Wholesale rates with boutique finishing. I ordered three sets and each one fits beautifully. Great value for handwork this fine.', bg: '#C88BB0', skin: '#EDB98A', hair: '#20242B', style: 3, shirt: '#8D3955' },
  { name: 'Ritika Verma', when: '1 month ago', score: '5.0', text: 'Third order from Niknim. Consistent quality, quick COD delivery, and returns were smooth when I needed a size exchange.', bg: '#F3C1DA', skin: '#D99873', hair: '#5A3A22', style: 0, shirt: '#B8327F' },
]

const AVATAR_SIZES = [44, 54, 64, 74, 84, 74, 64, 54, 44]

const Pfp = ({ bg, skin, hair, style, shirt }) => (
  <svg className="pface" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill={bg} />
    <path d="M10 66c2-12 10-18 22-18s20 6 22 18z" fill={shirt} />
    <ellipse cx="32" cy="30" rx="14" ry="15.5" fill={skin} />
    {style === 0 && <path d="M16.5 34c-2-16 6-24 15.5-24s17.5 8 15.5 24c-1.5-4-2.5-7-2.5-11-4 3-19 3-26 0 0 4-1 7-2.5 11z" fill={hair} />}
    {style === 1 && <><circle cx="32" cy="12" r="5.5" fill={hair} /><path d="M18 27c0-10 6-16 14-16s14 6 14 16c-3-6-7-9-14-9s-11 3-14 9z" fill={hair} /></>}
    {style === 2 && <path d="M17.5 30c-1-13 6.5-19 14.5-19s15.5 6 14.5 19c-2.5-7-6.5-10-14.5-10s-12 3-14.5 10z" fill={hair} />}
    {style === 3 && <path d="M15 42c-1.5-19 6-27 17-27s18.5 8 17 27c-2-3-3.5-6-3.5-11-5 3.5-22 3.5-27 0 0 5-1.5 8-3.5 11z" fill={hair} />}
    <g className="peyes">
      <circle cx="26" cy="30" r="1.9" fill="#3B2B2B" />
      <circle cx="38" cy="30" r="1.9" fill="#3B2B2B" />
    </g>
    <ellipse cx="22.5" cy="35" rx="2.6" ry="1.4" fill="#F2A6C0" opacity=".65" />
    <ellipse cx="41.5" cy="35" rx="2.6" ry="1.4" fill="#F2A6C0" opacity=".65" />
    <path d="M28 36.5c1.6 2 6.4 2 8 0" stroke="#8A4A4A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </svg>
)

const POSTS = [
  { title: 'Chikankari for modern wardrobes: a quiet luxury story.', img: 'https://placehold.co/360x248/F6F1E9/7B2943?text=Journal+1' },
  { title: 'Five ways to wear ivory all year round.', img: 'https://placehold.co/360x248/F3C1DA/7B2943?text=Journal+2' },
  { title: 'The festive edit: dressing up without the fuss.', img: 'https://placehold.co/360x248/D94FA3/FFFFFF?text=Journal+3' },
]

const MetaRow = () => (
  <ul className="bmeta">
    <li>
      <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="currentColor" strokeWidth="1.5" /></svg>
      Kristin
    </li>
    <li>
      <svg viewBox="0 0 24 24" fill="none"><rect x="4" y="5.5" width="16" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke="currentColor" strokeWidth="1.5" /></svg>
      19 Dec, 2025
    </li>
    <li>
      <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" /><circle cx="8" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="16" cy="12" r="1" fill="currentColor" /></svg>
      453
    </li>
  </ul>
)

export default function Community() {
  const [active, setActive] = useState(4)
  const [livePosts, setLivePosts] = useState(null)
  useEffect(() => onSnapshot(
    query(collection(db, 'blogs'), where('status', '==', 'published')),
    (s) => setLivePosts(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    () => setLivePosts(null),
  ), [])
  const posts = livePosts && livePosts.length ? livePosts : POSTS
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % REVIEWERS.length), 5000)
    return () => clearInterval(t)
  }, [])
  const at = (k) => REVIEWERS[(active + k + REVIEWERS.length) % REVIEWERS.length]

  return (
    <>
      {/* reviews */}
      <section className="reviews section-in" style={{ animationDelay: '.15s' }}>
        <h2 className="ctitle">Customer reviews</h2>
        <div className="avatar-row">
          {REVIEWERS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              className={i === active ? 'ava hl' : 'ava'}
              style={{ width: AVATAR_SIZES[i], height: AVATAR_SIZES[i] }}
              aria-label={`Show review from ${r.name}`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <Pfp {...r} />
            </button>
          ))}
        </div>
        <div className="rev-nav">
          <button className="carbtn" aria-label="Previous review" onClick={() => setActive((a) => (a + REVIEWERS.length - 1) % REVIEWERS.length)}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M13 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button className="carbtn" aria-label="Next review" onClick={() => setActive((a) => (a + 1) % REVIEWERS.length)}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M11 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <div className="rev-row" key={active}>
            {[-1, 0, 1].map((k) => {
              const r = at(k)
              const isCenter = k === 0
              return (
                <article
                  key={r.name}
                  className={`rev-card ${isCenter ? 'active rev-main' : 'rev-side'}`}
                  onClick={() => !isCenter && setActive((a) => (a + k + REVIEWERS.length) % REVIEWERS.length)}
                >
                <i className="corner c-tl" /><i className="corner c-tr" /><i className="corner c-br" /><i className="corner c-bl" />
                <div className="rev-head">
                  <h3>{r.name}</h3>
                  <small>{r.when}</small>
                </div>
                <p className="rev-score">{r.score}</p>
                <p className="rev-quote">{r.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      {/* journal */}
      <section className="blog px section-in" id="journal" style={{ animationDelay: '1.15s' }}>
        <div className="sec-head">
          <div className="sec-title">
            <span className="eyebrow">Notes on style &amp; the everyday</span>
            <h2>The Niknim journal.</h2>
          </div>
          <a className="wlink" href="#journal">
            Explore the journal
            <svg viewBox="0 0 17 17" fill="none"><path d="M5 12l7-7M6 5h6v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
        <div className="bb-row">
          {posts.map((post) => {
            const href = post.slug ? `#/blog/${post.slug}` : '#journal'
            return (
              <article className="bcard" key={post.id || post.title}>
                <a href={href} aria-label={post.title}><img src={post.img} alt={post.title} /></a>
                <MetaRow />
                <h3><a href={href}>{post.title}</a></h3>
                <p>{post.excerpt || 'Maecenas scelerisque, arcu quis tempus egestas, ligula diam molestie lectus, tincidunt malesuada arcu metus posuere.'}</p>
                <a className="btn-outline" href={href}>
                  Read more
                  <svg viewBox="0 0 18 18" fill="none"><path d="M3 9h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
              </article>
            )
          })}
        </div>
      </section>

      {/* perks */}
      <section className="perks section-in" style={{ animationDelay: '1.3s' }}>
        {[
          { h: 'Fastest delivery', p: 'Delivery in 24/H', icon: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />, extra: <><circle cx="7" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.5" /><circle cx="17" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.5" /></> },
          { h: '24 hours return', p: '100% money-back guarantee', icon: <path d="M4 12a8 8 0 0 1 13.7-5.7M20 12a8 8 0 0 1-13.7 5.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />, extra: <path d="M17.5 3v4h-4M6.5 21v-4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /> },
          { h: 'Secure payment', p: 'Your money is safe', icon: <path d="M6.5 8V6.8A2.8 2.8 0 0 1 9.3 4h5.4a2.8 2.8 0 0 1 2.8 2.8V8" stroke="currentColor" strokeWidth="1.5" />, extra: <rect x="3.5" y="8" width="17" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" /> },
          { h: 'Support 24/7', p: 'Live contact/message', icon: <path d="M4 12a8 8 0 0 1 16 0v4.5a2.5 2.5 0 0 1-2.5 2.5H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />, extra: <><rect x="3" y="12" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><rect x="17" y="12" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" /></> },
        ].map((k) => (
          <div className="perk" key={k.h}>
            <span className="picon">
              <svg viewBox="0 0 24 24" fill="none">
                {k.icon}
                {k.extra}
              </svg>
            </span>
            <div>
              <h3>{k.h}</h3>
              <p>{k.p}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
