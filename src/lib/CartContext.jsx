import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const STORAGE_KEY = 'niknim_cart'

// variant-aware line id: base::color/size — same product, different color/size = separate cart lines
const makeId = (p) => {
  const raw = p.id || p.slug || String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const base = String(raw).split('::')[0]
  const variant = [p.color, p.size].filter((x) => x != null && x !== '').join('/')
  return variant ? `${base}::${variant}` : base
}

const loadCart = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') || []
    const out = []
    for (const i of raw) {
      const id = makeId(i)
      const qty = i.qty || 1
      const hit = out.find((x) => x.id === id)
      if (hit) hit.qty = (hit.qty || 1) + qty
      else out.push({ ...i, id, qty })
    }
    return out
  } catch { return [] }
}

const CartCtx = createContext({ items: [], addItem: () => {}, removeItem: () => {}, setQty: () => {}, clearCart: () => {}, itemCount: 0, total: 0, toast: null, setToast: () => {} })

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)
  const [toast, setToast] = useState(null)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) }, [items])

  const addItem = useCallback((product, qty = 1) => {
    const p = { ...product, id: makeId(product) }
    const isNew = !items.some((i) => i.id === p.id)
    setItems((prev) => {
      const existing = prev.find((i) => i.id === p.id)
      return existing
        ? prev.map((i) => i.id === p.id ? { ...i, qty: (i.qty || 1) + qty } : i)
        : [...prev, { ...p, qty: qty || 1 }]
    })
    if (isNew) setToast(`${p.name || 'Item'} added to cart`)
  }, [items])

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const setQty = useCallback((id, qty) => {
    if (qty < 1) { removeItem(id); return }
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, qty } : i))
  }, [removeItem])

  const clearCart = useCallback(() => setItems([]), [])

  const itemCount = items.reduce((s, i) => s + (i.qty || 1), 0)
  const money = (v) => Number(String(v == null ? 0 : v).replace(/[₹,]/g, '')) || 0
  const total = items.reduce((s, i) => s + (money(i.discountPrice || i.price) * (i.qty || 1)), 0)

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t) }
  }, [toast])

  return (
    <CartCtx.Provider value={{ items, addItem, removeItem, setQty, clearCart, itemCount, total, toast, setToast }}>
      {children}
    </CartCtx.Provider>
  )
}

export const useCart = () => useContext(CartCtx)
