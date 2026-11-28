import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase.js'

export default function BlogPage({ slug }) {
  const [b, setB] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const q = query(collection(db, 'blogs'), where('slug', '==', slug))
    const un = onSnapshot(q, (s) => {
      if (s.empty) return setNotFound(true)
      const d = s.docs[0]
      setB({ id: d.id, ...d.data() })
      setNotFound(false)
    }, () => setNotFound(true))
    return un
  }, [slug])

  if (notFound) {
    return (
      <section className="bpage">
        <p className="auth-sub">Post not found. It may be an unpublished draft or the link is wrong.</p>
        <a className="wlink" href="#/">Back to home</a>
      </section>
    )
  }
  if (!b) return <section className="bpage"><p className="auth-sub">Loading…</p></section>

  return (
    <section className="bpage">
      <a className="wlink" href="#/">← Back to home</a>
      <article>
        <span className="eyebrow">{b.category || 'Journal'}</span>
        <h1>{b.seoTitle || b.title}</h1>
        <p className="bpage-meta">{b.author} · {b.publishedAt?.toDate?.().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) || b.date || ''}</p>
        <img className="bpage-cover" src={b.img} alt={b.title} />
        <p className="bpage-lead">{b.excerpt}</p>
        {(b.content || '').split(/\n\s*\n/).filter(Boolean).map((para, i) => <p className="bpage-body" key={i}>{para}</p>)}
        {b.tags?.length > 0 && <p className="bpage-tags">{b.tags.map((t) => `#${t}`).join('  ')}</p>}
        {b.seoDesc && <p className="auth-sub">{b.seoDesc}</p>}
      </article>
    </section>
  )
}
