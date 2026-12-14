import { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Cards from './components/Cards.jsx'
import Features from './components/Features.jsx'
import Occasions from './components/Occasions.jsx'
import Community from './components/Community.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import AdminPanel from './components/AdminPanel.jsx'
import ProductPage from './components/ProductPage.jsx'
import BlogPage from './components/BlogPage.jsx'
import Wishlist from './components/Wishlist.jsx'
import CartPage from './components/CartPage.jsx'
import Shop from './components/Shop.jsx'
import About from './components/About.jsx'
import { useAuth } from './lib/AuthContext.jsx'

// migrate legacy '#/...' urls to clean paths before first render
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', window.location.hash.slice(1))
}

export default function App() {
  const { isAdmin } = useAuth()
  const [route, setRoute] = useState(() => window.location.pathname + window.location.search)

  useEffect(() => {
    const current = () => window.location.pathname + window.location.search
    const onPop = () => setRoute(current())
    // intercept '#/...' anchor clicks -> pushState clean path, markup stays untouched
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest && e.target.closest('a[href^="#/"]')
      if (!a) return
      e.preventDefault()
      const clean = a.getAttribute('href').slice(1)
      if (current() !== clean) {
        window.history.pushState(null, '', clean)
        setRoute(clean)
      }
    }
    window.addEventListener('popstate', onPop)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [])

  // scroll top on route change; in-page anchors (#bestsellers etc.) keep native scroll
  useEffect(() => { window.scrollTo(0, 0) }, [route])

  if (route === '/shop' || route.startsWith('/shop?')) {
    return (
      <>
        <Header />
        <main><Shop /></main>
        <SiteFooter />
      </>
    )
  }
  if (route.startsWith('/product/')) {
    return (
      <>
        <Header />
        <main><ProductPage slug={decodeURIComponent(route.replace('/product/', ''))} /></main>
        <SiteFooter />
      </>
    )
  }
  if (route.startsWith('/blog/')) {
    return (
      <>
        <Header />
        <main><BlogPage slug={decodeURIComponent(route.replace('/blog/', ''))} /></main>
        <SiteFooter />
      </>
    )
  }
  if (route === '/wishlist') {
    return (
      <>
        <Header />
        <Wishlist />
      </>
    )
  }
  if (route === '/cart') {
    return (
      <>
        <Header />
        <CartPage />
        <SiteFooter />
      </>
    )
  }
  if (route === '/about') {
    return (
      <>
        <Header />
        <main><About /></main>
        <SiteFooter />
      </>
    )
  }
  if (route === '/admin' && isAdmin) {
    return (
      <>
        <Header />
        <main><AdminPanel /></main>
        <SiteFooter />
      </>
    )
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Cards />
        <Features />
        <Occasions />
        <Community />
      </main>
      <SiteFooter />
    </>
  )
}
