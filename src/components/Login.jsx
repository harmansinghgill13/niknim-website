import { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, updateProfile } from 'firebase/auth'
import { auth } from '../lib/firebase.js'
import { useAuth } from '../lib/AuthContext.jsx'

export default function Login({ onClose }) {
  const { user, isAdmin, logout } = useAuth()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) {
    return (
      <div className="auth-overlay" onClick={onClose}>
        <div className="auth-card" onClick={(e) => e.stopPropagation()}>
          <button className="auth-x" aria-label="Close" onClick={onClose}>×</button>
          <h3>{user.displayName || user.email}</h3>
          <p className="auth-sub">{isAdmin ? 'Admin access' : 'Signed in'}</p>
          {isAdmin && <a className="btn btn-primary" href="#/admin" onClick={onClose}>Admin panel</a>}
          <button className="auth-google" onClick={logout}>Log out</button>
        </div>
      </div>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try {
      if (mode === 'signup') await createUserWithEmailAndPassword(auth, email, pass).then((c) => updateProfile(c.user, { displayName: name }))
      else await signInWithEmailAndPassword(auth, email, pass)
      onClose()
    } catch (ex) {
      setErr(ex.code === 'auth/invalid-credential' ? 'Wrong email or password.' : ex.message.replace('Firebase: ', ''))
    } finally { setBusy(false) }
  }

  const google = async () => {
    setErr(''); setBusy(true)
    try { await signInWithPopup(auth, new GoogleAuthProvider()); onClose() }
    catch (ex) { setErr(ex.message.replace('Firebase: ', '')) } finally { setBusy(false) }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <form className="auth-card" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <button type="button" className="auth-x" aria-label="Close" onClick={onClose}>×</button>
        <h3>{mode === 'login' ? 'Welcome back' : 'Create account'}</h3>
        <p className="auth-sub">Sign in to shop, save favourites and track orders.</p>
        {mode === 'signup' && (
          <label>Full name
            <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" />
          </label>
        )}
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
        </label>
        <label>Password
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required minLength={6} placeholder="At least 6 characters" />
        </label>
        {err && <p className="auth-err">{err}</p>}
        <button className="btn btn-primary auth-submit" disabled={busy}>{mode === 'login' ? 'Sign in' : 'Sign up'}</button>
        <div className="auth-or">or</div>
        <button type="button" className="auth-google" onClick={google} disabled={busy}>
          <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.6z" /><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.1 0-5.8-2.1-6.8-5l-3.8 3C3.3 21.3 7.3 24 12 24z" /><path fill="#FBBC05" d="M5.2 14.4c-.3-.7-.4-1.5-.4-2.4s.2-1.7.4-2.4l-3.8-3C.6 8.3 0 10.1 0 12s.6 3.7 1.4 5.4l3.8-3z" /><path fill="#EA4335" d="M12 4.7c2.2 0 3.7.9 4.6 1.8l3.3-3.3C17.9 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.4 6.6l3.8 3c1-2.9 3.7-4.9 6.8-4.9z" /></svg>
          Continue with Google
        </button>
        <p className="auth-switch">
          {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr('') }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </form>
    </div>
  )
}
