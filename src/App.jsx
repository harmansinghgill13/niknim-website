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
import { useAuth } from './lib/AuthContext.jsx'

export default function App() {
  const { isAdmin } = useAuth()
  const [route, setRoute] = useState(window.location.hash)

  useEffect(() => {
    const onHash = () => { setRoute(window.location.hash); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (route.startsWith('#/product/')) {
    return (
      <>
        <Header />
        <main><ProductPage slug={decodeURIComponent(route.replace('#/product/', ''))} /></main>
        <SiteFooter />
      </>
    )
  }
  if (route.startsWith('#/blog/')) {
    return (
      <>
        <Header />
        <main><BlogPage slug={decodeURIComponent(route.replace('#/blog/', ''))} /></main>
        <SiteFooter />
      </>
    )
  }
  if (route === '#admin' && isAdmin) {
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
