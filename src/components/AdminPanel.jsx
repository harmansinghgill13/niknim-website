import { useEffect, useMemo, useRef, useState } from 'react'
import { collection, addDoc, updateDoc, deleteDoc, doc as fsDoc, onSnapshot, serverTimestamp, query, getDocs } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { useAuth } from '../lib/AuthContext.jsx'
import { COLORS, SIZES } from '../lib/catalog.js'

const EMPTY_PRODUCT = { name: '', slug: '', description: '', price: '', discountPrice: '', category: '', colors: [], sizes: [], qty: '', stock: 'in', featured: false, status: 'published', badge: 'SALE', count: '' }
const EMPTY_BLOG = { title: '', slug: '', excerpt: '', content: '', author: 'Kristin', category: '', tags: '', seoTitle: '', seoDesc: '', status: 'published' }
const EMPTY_CAT = { name: '' }

export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// qty drives stock status: 0 → out, ≤5 → low, else in
export const stockFromQty = (q) => (Number(q) <= 0 ? 'out' : Number(q) <= 5 ? 'low' : 'in')
const stockLabel = (s) => (s === 'out' ? 'Out of stock' : s === 'low' ? 'Low stock' : 'In stock')

async function uploadImg(file) {
  // no file storage on free plan — compress the image and embed it in the Firestore doc as base64
  const dataUrl = await new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result)
    r.onerror = () => rej(new Error('Could not read file'))
    r.readAsDataURL(file)
  })
  const img = await new Promise((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = () => rej(new Error('Not a valid image'))
    i.src = dataUrl
  })
  const max = 900
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * scale)
  c.height = Math.round(img.height * scale)
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(img, 0, 0, c.width, c.height)
  let q = 0.7
  let out = c.toDataURL('image/jpeg', q)
  while (out.length > 200000 && q > 0.3) { q -= 0.15; out = c.toDataURL('image/jpeg', q) }
  return out
}

function Field({ label, ...rest }) {
  return (
    <label className="afield">
      {label}
      <input {...rest} />
    </label>
  )
}

function Area({ label, ...rest }) {
  return (
    <label className="afield">
      {label}
      <textarea rows={3} {...rest} />
    </label>
  )
}

export default function AdminPanel() {
  const { user, isAdmin } = useAuth()
  const [tab, setTab] = useState('products')
  const [prod, setProd] = useState(EMPTY_PRODUCT)
  const [blog, setBlog] = useState(EMPTY_BLOG)
  const [cat, setCat] = useState(EMPTY_CAT)
  const [pImgs, setPImgs] = useState([])
  const [pUrl, setPUrl] = useState('')
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [products, setProducts] = useState(null)
  const [blogs, setBlogs] = useState(null)
  const [cats, setCats] = useState([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null) // { kind: 'ok'|'err', text }
  const [imgBusy, setImgBusy] = useState(false)
  const pfile = useRef(null)
  const bfile = useRef(null)

  useEffect(() => onSnapshot(collection(db, 'products'),
    (s) => setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (e) => setMsg({ kind: 'err', text: e.message })), [])
  useEffect(() => onSnapshot(collection(db, 'blogs'),
    (s) => setBlogs(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (e) => setMsg({ kind: 'err', text: e.message })), [])
  useEffect(() => onSnapshot(collection(db, 'categories'),
    (s) => setCats(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (e) => setMsg({ kind: 'err', text: `Categories load failed: ${e.message}` })), [])

  if (!isAdmin) {
    return (
      <section className="admin">
        <h2>Admin panel</h2>
        <p className="auth-sub">Signed in as {user?.email || 'guest'} — admin access required.</p>
      </section>
    )
  }

  const say = (kind, text) => setMsg({ kind, text })
  const ts = () => ({ updatedAt: serverTimestamp() })

  const clearCollection = async (col) => {
    const snap = await getDocs(query(collection(db, col)))
    await Promise.all(snap.docs.map((d) => deleteDoc(fsDoc(db, col, d.id))))
  }

  const addFiles = async (files, setter) => {
    setImgBusy(true)
    try {
      const urls = await Promise.all(Array.from(files).map((f) => uploadImg(f)))
      setter((prev) => [...prev, ...urls])
      say('ok', 'Image uploaded')
    } catch (ex) { say('err', ex.message) } finally { setImgBusy(false) }
  }

  const saveProduct = async (e) => {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      if (!pImgs.length) throw new Error('Add at least one image (file upload or URL)')
      if (pImgs.reduce((s, u) => s + u.length, 0) > 700000) throw new Error('Images too large for Firestore — remove one or use a URL image')
      const slug = prod.slug || slugify(prod.name)
      const price = Number(String(prod.price).replace(/[₹,]/g, '')) || 0
      const discountPrice = prod.discountPrice ? Number(String(prod.discountPrice).replace(/[₹,]/g, '')) : null
      const off = discountPrice && price > discountPrice ? `(${Math.round((1 - discountPrice / price) * 100)}% Off)` : ''
      const colors = Array.isArray(prod.colors) ? prod.colors : []
      const qty = prod.qty === '' || prod.qty == null ? null : Number(prod.qty)
      const sizes = Array.isArray(prod.sizes) ? prod.sizes : []
      const stock = qty == null ? (prod.stock || 'in') : stockFromQty(qty)
      const data = { ...prod, slug, price, discountPrice, off, imgs: pImgs, img: pImgs[0], colors, sizes, qty, stock, color: colors[0] || prod.color || '' }
      if (editId) { await updateDoc(fsDoc(db, 'products', editId), { ...data, ...ts() }); say('ok', 'Product updated ✓') }
      else { await clearCollection('products'); await addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp() }); say('ok', 'Product added ✓ — demo items removed, live on site') }
      setProd(EMPTY_PRODUCT); setPImgs([]); setPUrl(''); setEditId(null); if (pfile.current) pfile.current.value = ''
    } catch (ex) { say('err', ex.message) } finally { setBusy(false) }
  }

  const saveBlog = async (e) => {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      const bImgs = blog.img ? [blog.img] : []
      const file = bfile.current?.files?.[0]
      if (file) bImgs.unshift(await uploadImg(file))
      if (!bImgs.length) throw new Error('Add a cover image (file upload or URL)')
      const data = { ...blog, slug: blog.slug || slugify(blog.title), img: bImgs[0], tags: blog.tags.split(',').map((t) => t.trim()).filter(Boolean) }
      if (editId) {
        await updateDoc(fsDoc(db, 'blogs', editId), { ...data, ...ts() })
        say('ok', data.status === 'published' ? 'Blog updated & published ✓' : 'Blog draft updated ✓')
      } else {
        await clearCollection('blogs'); await addDoc(collection(db, 'blogs'), { ...data, createdAt: serverTimestamp(), publishedAt: data.status === 'published' ? serverTimestamp() : null })
        say('ok', data.status === 'published' ? 'Blog published ✓ — demo items removed, live on site' : 'Blog saved as draft ✓ — demo items removed')
      }
      setBlog(EMPTY_BLOG); setEditId(null); if (bfile.current) bfile.current.value = ''
    } catch (ex) { say('err', ex.message) } finally { setBusy(false) }
  }

  const saveCat = async (e) => {
    e.preventDefault()
    setMsg(null)
    const name = String(cat.name || '').trim()
    if (!name) { say('err', 'Enter a category name'); return }
    if (cats.some((c) => String(c.name || '').toLowerCase() === name.toLowerCase())) { say('err', 'Category already exists'); return }
    setBusy(true)
    try {
      await addDoc(collection(db, 'categories'), { name, slug: slugify(name), createdAt: serverTimestamp() })
      say('ok', 'Category added ✓'); setCat(EMPTY_CAT)
    } catch (ex) {
      const m = String(ex?.message || ex)
      say('err', /permission/i.test(m)
        ? 'Permission denied — signed-in email must be in Firestore doc config/admins (add it in Firebase console)'
        : m)
    } finally { setBusy(false) }
  }

  const remove = async (col, id) => {
    if (!window.confirm('Delete this item permanently?')) return
    try { await deleteDoc(fsDoc(db, col, id)); say('ok', 'Deleted ✓') }
    catch (ex) { say('err', ex.message) }
  }

  const editProduct = (p) => {
    setProd({
      name: p.name || '', slug: p.slug || '', description: p.description || p.sub || '', price: p.price ?? '', discountPrice: p.discountPrice ?? '',
      category: p.category || '', colors: Array.isArray(p.colors) ? p.colors : (p.color ? [p.color] : []), sizes: Array.isArray(p.sizes) ? p.sizes : [],
      qty: p.qty ?? '', stock: p.stock || 'in', featured: !!p.featured, status: p.status || 'published', badge: p.badge || 'SALE', count: p.count || '',
    })
    setPImgs(p.imgs?.length ? p.imgs : (p.img ? [p.img] : []))
    setEditId(p.id); setTab('products'); window.scrollTo(0, 0)
  }

  const editBlog = (b) => {
    setBlog({
      title: b.title || '', slug: b.slug || '', excerpt: b.excerpt || '', content: b.content || '', author: b.author || 'Kristin', category: b.category || '',
      tags: Array.isArray(b.tags) ? b.tags.join(', ') : (b.tags || ''), seoTitle: b.seoTitle || '', seoDesc: b.seoDesc || '', status: b.status || 'published',
    })
    setEditId(b.id); setTab('blogs'); window.scrollTo(0, 0)
  }

  const flt = (arr, fields) => arr?.filter((x) => {
    const hit = !search || fields.some((f) => String(x[f] || '').toLowerCase().includes(search.toLowerCase()))
    return hit && (!catFilter || x.category === catFilter)
  })
  const fltProducts = useMemo(() => flt(products, ['name', 'slug', 'category']), [products, search, catFilter])
  const fltBlogs = useMemo(() => flt(blogs, ['title', 'slug', 'category', 'tags']), [blogs, search, catFilter])

  return (
    <section className="admin">
      <div className="sec-head">
        <div className="sec-title">
          <span className="eyebrow">Niknim control room</span>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", color: 'var(--maroon)', fontWeight: 500, fontSize: 32 }}>Admin panel</h2>
        </div>
        <span className="chip">{user?.email}</span>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'products' ? 'admin-tab on' : 'admin-tab'} onClick={() => { setTab('products'); setEditId(null) }}>Products ({products?.length ?? '…'})</button>
        <button className={tab === 'blogs' ? 'admin-tab on' : 'admin-tab'} onClick={() => { setTab('blogs'); setEditId(null) }}>Blogs ({blogs?.length ?? '…'})</button>
        <button className={tab === 'cats' ? 'admin-tab on' : 'admin-tab'} onClick={() => { setTab('cats'); setEditId(null) }}>Categories ({cats.length})</button>
        {msg && <span className={msg.kind === 'err' ? 'admin-msg err' : 'admin-msg'}>{msg.text}</span>}
      </div>

      {imgBusy && <p className="admin-msg">Uploading image…</p>}

      {tab === 'products' && (
        <>
          <form className="aform" onSubmit={saveProduct}>
            <span className="aform-title">{editId ? 'Edit product' : 'Add new product'}</span>
            <Field label="Product name" value={prod.name} onChange={(e) => setProd({ ...prod, name: e.target.value, slug: prod.slug || slugify(e.target.value) })} required placeholder="Ivory Chikankari kurta set" />
            <Field label="Slug (URL)" value={prod.slug} onChange={(e) => setProd({ ...prod, slug: slugify(e.target.value) })} placeholder="ivory-chikankari-kurta-set" />
            <Area label="Description" value={prod.description} onChange={(e) => setProd({ ...prod, description: e.target.value })} placeholder="Full product description…" className="full" />
            <Field label="Price ₹ (MRP)" type="number" min="0" value={prod.price} onChange={(e) => setProd({ ...prod, price: e.target.value })} required placeholder="1099" />
            <Field label="Discounted price ₹" type="number" min="0" value={prod.discountPrice} onChange={(e) => setProd({ ...prod, discountPrice: e.target.value })} placeholder="999" />
            <label className="afield">Category
              <input list="catlist" value={prod.category} onChange={(e) => setProd({ ...prod, category: e.target.value })} placeholder="Chikankari" />
              <datalist id="catlist">{cats.map((c) => <option key={c.id} value={c.name} />)}</datalist>
            </label>
            <label className="afield">Stock qty (auto status)
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="number" min="0" value={prod.qty} placeholder="20" style={{ flex: 1 }}
                  onChange={(e) => { const v = e.target.value; setProd({ ...prod, qty: v, stock: v === '' ? 'in' : stockFromQty(v) }) }} />
                <span className="chip" style={{ background: prod.stock === 'out' ? '#EE5858' : prod.stock === 'low' ? '#E8A33D' : '#2DB224', color: '#fff', whiteSpace: 'nowrap' }}>{stockLabel(prod.stock)}</span>
              </div>
            </label>
            <div className="afield">Colors
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {COLORS.map((c) => {
                  const on = prod.colors.includes(c.name)
                  return (
                    <label key={c.name} className="acheck">
                      <input type="checkbox" checked={on} onChange={() => setProd({ ...prod, colors: on ? prod.colors.filter((x) => x !== c.name) : [...prod.colors, c.name] })} />
                      <span style={{ width: 12, height: 12, borderRadius: '50%', background: c.hex, display: 'inline-block' }} />
                      {c.name}
                    </label>
                  )
                })}
              </div>
            </div>
            <div className="afield">Sizes
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {SIZES.map((s) => {
                  const on = prod.sizes.includes(s)
                  return (
                    <label key={s} className="acheck">
                      <input type="checkbox" checked={on} onChange={() => setProd({ ...prod, sizes: on ? prod.sizes.filter((x) => x !== s) : [...prod.sizes, s] })} />
                      {s}
                    </label>
                  )
                })}
              </div>
            </div>
            <label className="afield">Badge
              <select value={prod.badge} onChange={(e) => setProd({ ...prod, badge: e.target.value })}>
                <option>SALE</option><option>NEW</option><option value="">None</option>
              </select>
            </label>
            <Field label="Rating count" value={prod.count} onChange={(e) => setProd({ ...prod, count: e.target.value })} placeholder="(2,183)" />
            <label className="afield">Visibility
              <select value={prod.status} onChange={(e) => setProd({ ...prod, status: e.target.value })}>
                <option value="published">Published (public)</option><option value="draft">Draft (hidden)</option>
              </select>
            </label>
            <label className="afield acheck">
              <input type="checkbox" checked={prod.featured} onChange={(e) => setProd({ ...prod, featured: e.target.checked })} />
              Featured product
            </label>
            <label className="afield">Image files (first = cover)
              <input type="file" accept="image/*" multiple ref={pfile} onChange={(e) => e.target.files.length && addFiles(e.target.files, setPImgs)} />
            </label>
            <label className="afield">…or image URL
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={pUrl} onChange={(e) => setPUrl(e.target.value)} placeholder="https://…/product.png" style={{ flex: 1 }} />
                <button type="button" className="abtn" style={{ height: 44 }} onClick={() => { if (pUrl.trim()) { setPImgs([...pImgs, pUrl.trim()]); setPUrl('') } }}>Add</button>
              </div>
            </label>
            {pImgs.length > 0 && (
              <div className="athumbs">
                {pImgs.map((u, k) => (
                  <span className="athumb" key={`${u}-${k}`}>
                    <img src={u} alt="" />
                    <button type="button" aria-label={`Remove image ${k + 1}`} onClick={() => setPImgs(pImgs.filter((_, j) => j !== k))}>×</button>
                    {k === 0 && <em>cover</em>}
                  </span>
                ))}
              </div>
            )}
            <div className="full abtns">
              <button className="btn btn-primary btn-sm" disabled={busy || imgBusy}>{busy ? 'Saving…' : editId ? 'Update product' : 'Add product'}</button>
              {editId && <button type="button" className="btn-outline btn-sm" onClick={() => { setEditId(null); setProd(EMPTY_PRODUCT); setPImgs([]); setPUrl(''); if (pfile.current) pfile.current.value = '' }}>Cancel</button>}
            </div>
          </form>

          <div className="admin-tools">
            <input className="asearch" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="alist">
            {products === null && <p className="auth-sub">Loading products…</p>}
            {fltProducts?.map((p) => (
              <div className="arow" key={p.id}>
                <img src={p.img || p.imgs?.[0]} alt="" />
                <div className="arow-info">
                  <strong>{p.name}{p.featured ? ' ★' : ''}{p.status === 'draft' ? ' · draft' : ''}</strong>
                  <span>{p.category || '—'} · ₹{p.discountPrice || p.price} · {p.stock === 'out' ? 'Out of stock' : p.stock === 'low' ? 'Low stock' : 'In stock'} · /{p.slug}</span>
                </div>
                <button className="abtn" onClick={() => editProduct(p)}>Edit</button>
                <button className="abtn danger" onClick={() => remove('products', p.id)}>Delete</button>
              </div>
            ))}
            {products !== null && !fltProducts?.length && <p className="auth-sub">No products match{search || catFilter ? ' your search' : ' yet'}.</p>}
          </div>
        </>
      )}

      {tab === 'blogs' && (
        <>
          <form className="aform" onSubmit={saveBlog}>
            <span className="aform-title">{editId ? 'Edit blog post' : 'Add blog post'}</span>
            <Field label="Title" value={blog.title} onChange={(e) => setBlog({ ...blog, title: e.target.value, slug: blog.slug || slugify(e.target.value) })} required placeholder="Chikankari for modern wardrobes" />
            <Field label="Slug (URL)" value={blog.slug} onChange={(e) => setBlog({ ...blog, slug: slugify(e.target.value) })} placeholder="chikankari-modern-wardrobes" />
            <Area label="Short description" value={blog.excerpt} onChange={(e) => setBlog({ ...blog, excerpt: e.target.value })} required placeholder="Shown on the card…" className="full" />
            <Area label="Full content (blank line = new paragraph)" value={blog.content} onChange={(e) => setBlog({ ...blog, content: e.target.value })} rows={6} className="full" placeholder="Write the blog here…" />
            <Field label="Author" value={blog.author} onChange={(e) => setBlog({ ...blog, author: e.target.value })} />
            <Field label="Category" value={blog.category} onChange={(e) => setBlog({ ...blog, category: e.target.value })} placeholder="Style guide" />
            <Field label="Tags (comma separated)" value={blog.tags} onChange={(e) => setBlog({ ...blog, tags: e.target.value })} placeholder="chikankari, summer, cotton" />
            <Field label="SEO title" value={blog.seoTitle} onChange={(e) => setBlog({ ...blog, seoTitle: e.target.value })} />
            <Area label="SEO description" value={blog.seoDesc} onChange={(e) => setBlog({ ...blog, seoDesc: e.target.value })} />
            <label className="afield">Cover image file
              <input type="file" accept="image/*" ref={bfile} />
            </label>
            <label className="afield">…or cover image URL
              <input value={blog.img || ''} onChange={(e) => setBlog({ ...blog, img: e.target.value })} placeholder="https://…/cover.png" />
            </label>
            {blog.img && <div className="athumbs"><span className="athumb"><img src={blog.img} alt="" /><button type="button" aria-label="Remove cover" onClick={() => setBlog({ ...blog, img: '' })}>×</button></span></div>}
            <label className="afield">Visibility
              <select value={blog.status} onChange={(e) => setBlog({ ...blog, status: e.target.value })}>
                <option value="published">Published (public)</option><option value="draft">Draft (hidden)</option>
              </select>
            </label>
            <div className="full abtns">
              <button className="btn btn-primary btn-sm" disabled={busy || imgBusy}>{busy ? 'Saving…' : editId ? 'Update post' : 'Add post'}</button>
              {editId && <button type="button" className="btn-outline btn-sm" onClick={() => { setEditId(null); setBlog(EMPTY_BLOG); if (bfile.current) bfile.current.value = '' }}>Cancel</button>}
            </div>
          </form>

          <div className="admin-tools">
            <input className="asearch" placeholder="Search blogs…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="alist">
            {blogs === null && <p className="auth-sub">Loading blogs…</p>}
            {fltBlogs?.map((b) => (
              <div className="arow" key={b.id}>
                <img src={b.img} alt="" />
                <div className="arow-info">
                  <strong>{b.title}{b.status === 'draft' ? ' · draft' : ''}</strong>
                  <span>{b.category || '—'} · {b.author} · /{b.slug}</span>
                </div>
                <button className="abtn" onClick={() => editBlog(b)}>Edit</button>
                <button className="abtn danger" onClick={() => remove('blogs', b.id)}>Delete</button>
              </div>
            ))}
            {blogs !== null && !fltBlogs?.length && <p className="auth-sub">No blogs match{search ? ' your search' : ' yet'}.</p>}
          </div>
        </>
      )}

      {tab === 'cats' && (
        <>
          <form className="aform" onSubmit={saveCat}>
            <span className="aform-title">Product categories</span>
            <Field label="Category name" value={cat.name} onChange={(e) => setCat({ name: e.target.value })} required placeholder="Chikankari" />
            <div className="full abtns"><button className="btn btn-primary btn-sm" disabled={busy}>Add category</button></div>
          </form>
          <div className="alist">
            {cats.map((c) => (
              <div className="arow" key={c.id}>
                <div className="arow-info"><strong>{c.name}</strong><span>/{c.slug}</span></div>
                <button className="abtn danger" onClick={() => remove('categories', c.id)}>Delete</button>
              </div>
            ))}
            {!cats.length && <p className="auth-sub">No categories yet — products also accept free-typed category names.</p>}
          </div>
        </>
      )}
    </section>
  )
}
