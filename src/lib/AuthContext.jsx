import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebase.js'

const ENV_ADMINS = (import.meta.env.VITE_ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)

const AuthCtx = createContext({ user: null, isAdmin: false, logout: () => {} })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u)
    if (!u) return setIsAdmin(false)
    // owner emails from .env always admin; extra admins read live from Firestore config/admins
    if (ENV_ADMINS.includes((u.email || '').toLowerCase())) return setIsAdmin(true)
    getDoc(doc(db, 'config', 'admins'))
      .then((s) => setIsAdmin(s.exists() && (s.data().emails || []).map((e) => String(e).toLowerCase()).includes((u.email || '').toLowerCase())))
      .catch(() => setIsAdmin(false))
  }), [])

  return <AuthCtx.Provider value={{ user, isAdmin, logout: () => signOut(auth) }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
