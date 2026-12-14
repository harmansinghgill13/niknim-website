import { useEffect, useMemo, useRef, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { useCart } from '../lib/CartContext.jsx'
import {
  CATEGORIES,
  COLORS,
  DISCOUNT_OPTIONS,
  FALLBACK_PRODUCTS,
  PRICE_PRESETS,
  SIZES,
  normalizeProduct,
} from '../lib/catalog.js'

const PAGE_SIZE = 12
const MAX_SLIDER_PRICE = 5000

function readFilters() {
  const params = new URLSearchParams(window.location.search)
  return {
    category: params.get('category') || '',
    badge: params.get('badge') || '',
  }
}

export default function Shop() {
  const { addItem } = useCart()
  const gridTopRef = useRef(null)

  const [liveProducts, setLiveProducts] = useState(null)
  const [liveCategories, setLiveCategories] = useState([])
  const [wishlist, setWishlist] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('niknim_wishlist') || '[]')) } catch { return new Set() }
  })
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const initial = useMemo(() => readFilters(), [])
  const [selectedCategory, setSelectedCategory] = useState(initial.category)
  const [badgeFilter, setBadgeFilter] = useState(initial.badge)
  const [pricePreset, setPricePreset] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedSizes, setSelectedSizes] = useState([])
  const [minDiscount, setMinDiscount] = useState(null)
  const [selectedColors, setSelectedColors] = useState([])
  const [sortBy, setSortBy] = useState('popular')
  const [page, setPage] = useState(1)

  // resync filters when App pushes a new path+query (pushState fires no event)
  const search = window.location.search
  useEffect(() => {
    const next = readFilters()
    setSelectedCategory(next.category)
    setBadgeFilter(next.badge)
    setPage(1)
  }, [search])

  useEffect(() => {
    const unProducts = onSnapshot(
      query(collection(db, 'products'), where('status', '==', 'published')),
      (snap) => setLiveProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setLiveProducts(null),
    )
    const unCats = onSnapshot(
      collection(db, 'categories'),
      (snap) => setLiveCategories(snap.docs.map((d) => d.data()?.name).filter(Boolean)),
      () => setLiveCategories([]),
    )
    return () => { unProducts(); unCats() }
  }, [])

  const allProducts = useMemo(() => {
    const source = liveProducts && liveProducts.length ? liveProducts : FALLBACK_PRODUCTS
    return source.map((p, idx) => normalizeProduct(p, idx))
  }, [liveProducts])

  const categoryList = useMemo(() => {
    const set = new Set([...CATEGORIES, ...liveCategories])
    allProducts.forEach((p) => { if (p.category) set.add(p.category) })
    return Array.from(set)
  }, [allProducts, liveCategories])

  const categoryCounts = useMemo(() => {
    const counts = {}
    allProducts.forEach((p) => {
      const key = p.category || 'Chikankari'
      counts[key] = (counts[key] || 0) + 1
    })
    return counts
  }, [allProducts])

  const sizeCounts = useMemo(() => {
    const counts = {}
    SIZES.forEach((s) => { counts[s] = 0 })
    allProducts.forEach((p) => {
      p.sizes.forEach((s) => {
        if (counts[s] !== undefined) counts[s] += 1
      })
    })
    return counts
  }, [allProducts])

  const colorCounts = useMemo(() => {
    const counts = {}
    COLORS.forEach((c) => { counts[c.name] = 0 })
    allProducts.forEach((p) => {
      if (counts[p.color] !== undefined) counts[p.color] += 1
    })
    return counts
  }, [allProducts])

  const effectiveMin = minPrice !== '' ? Number(minPrice) : 0
  const effectiveMax = maxPrice !== '' ? Number(maxPrice) : MAX_SLIDER_PRICE

  const filteredProducts = useMemo(() => {
    const list = allProducts.filter((p) => {
      if (selectedCategory && p.category.toLowerCase() !== selectedCategory.toLowerCase()) return false
      if (badgeFilter && String(p.badge || '').toUpperCase() !== badgeFilter.toUpperCase()) return false
      if (minPrice !== '' && p.effectivePrice < Number(minPrice)) return false
      if (maxPrice !== '' && p.effectivePrice > Number(maxPrice)) return false
      if (selectedSizes.length && !selectedSizes.some((s) => p.sizes.includes(s))) return false
      if (minDiscount != null && p.discountPct < minDiscount) return false
      if (selectedColors.length && !selectedColors.includes(p.color)) return false
      return true
    })

    const sorted = [...list]
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.effectivePrice - b.effectivePrice)
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.effectivePrice - a.effectivePrice)
    else if (sortBy === 'discount') sorted.sort((a, b) => b.discountPct - a.discountPct)
    else if (sortBy === 'newest') sorted.sort((a, b) => (b.badge === 'NEW' ? 1 : 0) - (a.badge === 'NEW' ? 1 : 0))
    else sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    return sorted
  }, [allProducts, selectedCategory, badgeFilter, minPrice, maxPrice, selectedSizes, minDiscount, selectedColors, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredProducts.slice(start, start + PAGE_SIZE)
  }, [filteredProducts, currentPage])

  const toggleSize = (size) => {
    setPage(1)
    setSelectedSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]))
  }

  const toggleColor = (color) => {
    setPage(1)
    setSelectedColors((prev) => (prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]))
  }

  const selectPreset = (preset) => {
    setPage(1)
    setPricePreset(preset.id)
    if (preset.id === 'all') {
      setMinPrice('')
      setMaxPrice('')
    } else {
      setMinPrice(String(preset.min))
      setMaxPrice(String(preset.max))
    }
  }

  const clearAllFilters = () => {
    setSelectedCategory('')
    setBadgeFilter('')
    setPricePreset('all')
    setMinPrice('')
    setMaxPrice('')
    setSelectedSizes([])
    setMinDiscount(null)
    setSelectedColors([])
    setPage(1)
  }

  const toggleWish = (id) => {
    setWishlist((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      try { localStorage.setItem('niknim_wishlist', JSON.stringify([...next])) } catch {}
      return next
    })
  }

  const activeChips = []
  if (selectedCategory) activeChips.push({ key: 'cat', label: selectedCategory, onRemove: () => { setSelectedCategory(''); setPage(1) } })
  if (badgeFilter) activeChips.push({ key: 'badge', label: badgeFilter === 'NEW' ? 'New Arrivals' : badgeFilter, onRemove: () => { setBadgeFilter(''); setPage(1) } })
  if (minPrice !== '' || maxPrice !== '') {
    const lo = minPrice !== '' ? `₹${minPrice}` : '₹0'
    const hi = maxPrice !== '' ? `₹${maxPrice}` : 'Any'
    activeChips.push({ key: 'price', label: `${lo} – ${hi}`, onRemove: () => selectPreset(PRICE_PRESETS[0]) })
  }
  selectedSizes.forEach((s) => activeChips.push({ key: `size-${s}`, label: `Size ${s}`, onRemove: () => toggleSize(s) }))
  if (minDiscount != null) activeChips.push({ key: 'disc', label: `${minDiscount}%+ Off`, onRemove: () => { setMinDiscount(null); setPage(1) } })
  selectedColors.forEach((c) => activeChips.push({ key: `col-${c}`, label: `${c} color`, onRemove: () => toggleColor(c) }))

  const goToPage = (p) => {
    const clamped = Math.max(1, Math.min(totalPages, p))
    setPage(clamped)
    gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const sliderMinPct = Math.max(0, Math.min(100, (effectiveMin / MAX_SLIDER_PRICE) * 100))
  const sliderMaxPct = Math.max(sliderMinPct, Math.min(100, (Math.min(effectiveMax, MAX_SLIDER_PRICE) / MAX_SLIDER_PRICE) * 100))

  return (
    <div className="shop-page">
      {/* Hero Banner */}
      <section className="shop-hero" aria-label="Shop Hero">
        <h1 className="sr-only">Shop Now — Niknim Creation</h1>
        <img src="/shop-hero.png" alt="Shop Now — Home / Shop / Kurtis" className="shop-hero-img" />
      </section>

      {/* Main Catalog Area */}
      <section className="shop-wrap" ref={gridTopRef}>
        <div className="shop-container">
          {/* Top Bar */}
          <div className="shop-topbar">
            <div className="shop-topbar-row">
              <div className="shop-filters-heading">
                <h2>FILTERS</h2>
                <button
                  type="button"
                  className="shop-mobile-filter-btn"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  aria-expanded={mobileFiltersOpen}
                >
                  {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
                  {activeChips.length > 0 && <span className="shop-filter-badge">{activeChips.length}</span>}
                </button>
              </div>
              <div className="shop-results-sort">
                <div className="shop-found-count">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'} found
                </div>
                <label className="shop-sort">
                  <span>Sort by:</span>
                  <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1) }}>
                    <option value="popular">Most Popular</option>
                    <option value="newest">New Arrivals</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="discount">Highest Discount</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="shop-divider" />

            {/* Active Filters Bar */}
            <div className="shop-active-bar-wrap">
              <div className="shop-active-bar">
                <div className="shop-active-chips">
                  <span className="shop-active-label">Active Filters:</span>
                  {activeChips.length === 0 ? (
                    <span className="shop-active-none">All products</span>
                  ) : (
                    <>
                      {activeChips.map((chip) => (
                        <button
                          key={chip.key}
                          type="button"
                          className="shop-chip"
                          onClick={chip.onRemove}
                          aria-label={`Remove ${chip.label} filter`}
                        >
                          <span>{chip.label}</span>
                          <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                          </svg>
                        </button>
                      ))}
                      <button type="button" className="shop-clear-inline" onClick={clearAllFilters}>
                        Clear all
                      </button>
                    </>
                  )}
                </div>
                <div className="shop-active-total">
                  <strong>{filteredProducts.length}</strong> <span>Results found.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Body: Sidebar + Grid */}
          <div className="shop-body">
            <aside className={`shop-sidebar ${mobileFiltersOpen ? 'open' : ''}`} aria-label="Product filters">
              {/* Category */}
              <div className="shop-fgroup">
                <div className="shop-fgroup-head">
                  <h3>Category</h3>
                  {selectedCategory && (
                    <button type="button" className="shop-clear-link" onClick={() => { setSelectedCategory(''); setPage(1) }}>
                      Clear all
                    </button>
                  )}
                </div>
                <div className="shop-flist">
                  {categoryList.map((cat) => {
                    const active = selectedCategory.toLowerCase() === cat.toLowerCase()
                    return (
                      <button
                        key={cat}
                        type="button"
                        className={`shop-opt ${active ? 'active' : ''}`}
                        onClick={() => { setSelectedCategory(active ? '' : cat); setPage(1) }}
                        aria-pressed={active}
                      >
                        <span className={`shop-radio ${active ? 'checked' : ''}`} />
                        <span className="shop-opt-text">
                          {cat} <small>({categoryCounts[cat] || 0})</small>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="shop-divider" />

              {/* Price Range */}
              <div className="shop-fgroup">
                <h3>Price Range</h3>
                <div className="shop-range-wrap">
                  <div className="shop-range-track">
                    <div
                      className="shop-range-fill"
                      style={{ left: `${sliderMinPct}%`, right: `${100 - sliderMaxPct}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={MAX_SLIDER_PRICE}
                    step={50}
                    value={Math.min(effectiveMin, MAX_SLIDER_PRICE)}
                    aria-label="Minimum price slider"
                    className="shop-range-input"
                    onChange={(e) => {
                      const val = Math.min(Number(e.target.value), effectiveMax)
                      setMinPrice(String(val))
                      setPricePreset('custom')
                      setPage(1)
                    }}
                  />
                  <input
                    type="range"
                    min={0}
                    max={MAX_SLIDER_PRICE}
                    step={50}
                    value={Math.min(effectiveMax, MAX_SLIDER_PRICE)}
                    aria-label="Maximum price slider"
                    className="shop-range-input"
                    onChange={(e) => {
                      const val = Math.max(Number(e.target.value), effectiveMin)
                      setMaxPrice(String(val))
                      setPricePreset('custom')
                      setPage(1)
                    }}
                  />
                </div>
                <div className="shop-price-inputs">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min price"
                    value={minPrice}
                    aria-label="Minimum price"
                    onChange={(e) => { setMinPrice(e.target.value); setPricePreset('custom'); setPage(1) }}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Max price"
                    value={maxPrice}
                    aria-label="Maximum price"
                    onChange={(e) => { setMaxPrice(e.target.value); setPricePreset('custom'); setPage(1) }}
                  />
                </div>
                <div className="shop-flist">
                  {PRICE_PRESETS.map((preset) => {
                    const active = pricePreset === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`shop-opt ${active ? 'active' : ''}`}
                        onClick={() => selectPreset(preset)}
                        aria-pressed={active}
                      >
                        <span className={`shop-radio ${active ? 'checked' : ''}`} />
                        <span className="shop-opt-text">{preset.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="shop-divider" />

              {/* Size */}
              <div className="shop-fgroup">
                <h3>Size</h3>
                <div className="shop-flist">
                  {SIZES.map((sz) => {
                    const checked = selectedSizes.includes(sz)
                    return (
                      <button
                        key={sz}
                        type="button"
                        className={`shop-opt ${checked ? 'active' : ''}`}
                        onClick={() => toggleSize(sz)}
                        aria-pressed={checked}
                      >
                        <span className={`shop-check ${checked ? 'checked' : ''}`}>
                          {checked && (
                            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path d="M2.5 6.2L5 8.7L9.5 3.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        <span className="shop-opt-text">
                          {sz} <small>({sizeCounts[sz] || 0})</small>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="shop-divider" />

              {/* Discount */}
              <div className="shop-fgroup">
                <h3>Discount</h3>
                <div className="shop-flist">
                  {DISCOUNT_OPTIONS.map((pct) => {
                    const active = minDiscount === pct
                    return (
                      <button
                        key={pct}
                        type="button"
                        className={`shop-opt ${active ? 'active' : ''}`}
                        onClick={() => { setMinDiscount(active ? null : pct); setPage(1) }}
                        aria-pressed={active}
                      >
                        <span className={`shop-radio ${active ? 'checked' : ''}`} />
                        <span className="shop-opt-text">{pct}% and above</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="shop-divider" />

              {/* Color */}
              <div className="shop-fgroup">
                <h3>Color</h3>
                <div className="shop-flist">
                  {COLORS.map((col) => {
                    const checked = selectedColors.includes(col.name)
                    return (
                      <button
                        key={col.name}
                        type="button"
                        className={`shop-opt ${checked ? 'active' : ''}`}
                        onClick={() => toggleColor(col.name)}
                        aria-pressed={checked}
                      >
                        <span
                          className={`shop-color-box ${checked ? 'checked' : ''}`}
                          style={{ background: col.hex }}
                        >
                          {checked && (
                            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path d="M2.5 6.2L5 8.7L9.5 3.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        <span className="shop-opt-text">
                          {col.name} <small>({colorCounts[col.name] || 0})</small>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </aside>

            {/* Right Product Grid & Pagination */}
            <div className="shop-main">
              {pagedProducts.length === 0 ? (
                <div className="shop-empty">
                  <h3>No matching products found</h3>
                  <p>Try adjusting or clearing your selected filters to explore more Niknim pieces.</p>
                  <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                    Reset all filters
                  </button>
                </div>
              ) : (
                <div className="shop-grid">
                  {pagedProducts.map((p) => {
                    const isNew = String(p.badge || '').toUpperCase() === 'NEW'
                    const badgeLabel = isNew ? 'new arrivals' : p.badge || 'SALE'
                    const href = `#/product/${encodeURIComponent(p.slug)}`
                    const wished = wishlist.has(p.id)
                    return (
                      <article key={p.id} className="shop-card">
                        <div className="shop-card-media">
                          <a href={href} aria-label={p.name}>
                            <img src={p.img} alt={p.name} loading="lazy" />
                          </a>
                          {p.badge && (
                            <span className={`shop-pill ${isNew ? 'is-new' : 'is-sale'}`}>
                              {badgeLabel}
                            </span>
                          )}
                          <button
                            type="button"
                            className={`shop-wish-btn ${wished ? 'on' : ''}`}
                            aria-label={wished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
                            onClick={() => toggleWish(p.id)}
                          >
                            <svg viewBox="0 0 24 24" fill="none">
                              <path
                                d="M12 19s-6.5-4.3-8.3-8A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 20.3 11c-1.8 3.7-8.3 8-8.3 8Z"
                                stroke={wished ? '#D94FA3' : 'currentColor'}
                                strokeWidth="1.7"
                                fill={wished ? '#D94FA3' : 'none'}
                              />
                            </svg>
                          </button>
                        </div>
                        <div className="shop-card-info">
                          <h3>
                            <a href={href}>{p.name}</a>
                          </h3>
                          <div className="shop-card-price">
                            <strong>₹{p.effectivePrice}</strong>
                            {p.originalPrice && <del>₹ {p.originalPrice}</del>}
                            {p.discountPct > 0 && <em>({p.discountPct}% Off)</em>}
                          </div>
                          <button
                            type="button"
                            className="shop-add-btn"
                            onClick={() => addItem(p)}
                          >
                            Add to cart
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="shop-pagination" aria-label="Shop pages">
                  <button
                    type="button"
                    className="shop-page-arrow"
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    onClick={() => goToPage(currentPage - 1)}
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div className="shop-page-nums">
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const num = idx + 1
                      const active = num === currentPage
                      return (
                        <button
                          key={num}
                          type="button"
                          className={`shop-page-num ${active ? 'active' : ''}`}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => goToPage(num)}
                        >
                          {String(num).padStart(2, '0')}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    type="button"
                    className="shop-page-arrow"
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                    onClick={() => goToPage(currentPage + 1)}
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </nav>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
