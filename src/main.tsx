import { Component, lazy, StrictMode, Suspense, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { LazyMotion, MotionConfig } from 'motion/react'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import './styles/base.css'
import './styles/palette.css'
import './styles/header.css'
import './styles/pages.css'
import './styles/depth.css'
import './styles/cityEdits.css'
import { ShopProvider, useShop } from './shop'
import { CommerceProvider, useCommerce } from './commerce'
import { brand } from './brand'
import { Footer, Header, ShopPanels, SupportWidget } from './components/Layout'
import { Empty } from './components/Common'
import Home from './pages/Home'

const Catalogue = lazy(() => import('./pages/Catalogue'))
const Collections = lazy(() => import('./pages/Catalogue').then(module => ({ default: module.Collections })))
const CityEdits = lazy(() => import('./pages/CityEdits'))
const ProductPage = lazy(() => import('./pages/Product'))
const QuickView = lazy(() => import('./pages/Product').then(module => ({ default: module.QuickView })))
const Market = lazy(() => import('./pages/Market'))
const Bag = lazy(() => import('./pages/Commerce').then(module => ({ default: module.Bag })))
const Wishlist = lazy(() => import('./pages/Commerce').then(module => ({ default: module.Wishlist })))
const Checkout = lazy(() => import('./pages/Commerce').then(module => ({ default: module.Checkout })))
const Confirmation = lazy(() => import('./pages/Commerce').then(module => ({ default: module.Confirmation })))
const Account = lazy(() => import('./pages/Account').then(module => ({ default: module.Account })))
const SignIn = lazy(() => import('./pages/Account').then(module => ({ default: module.SignIn })))
const Bespoke = lazy(() => import('./pages/Bespoke'))
const Maison = lazy(() => import('./pages/Editorial').then(module => ({ default: module.Maison })))
const Support = lazy(() => import('./pages/Editorial').then(module => ({ default: module.Support })))
const Legal = lazy(() => import('./pages/Editorial').then(module => ({ default: module.Legal })))
const Admin = lazy(() => import('./admin/Admin'))
const loadMotion = () => import('./motionFeatures').then(module => module.default)

function Loading() {
  return <div className="section-shell route-loading" role="status"><span className="sr-only">Loading page</span><div /><div /><div /></div>
}

class RouteBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <div className="section-shell empty-state" role="alert"><h2>This page could not load</h2><p>Refresh the storefront to try again.</p><button className="button primary" onClick={() => window.location.reload()}>Refresh page</button></div>
  }
}

function App() {
  const location = useLocation()
  const { track } = useCommerce()
  const { country, notice, quick, setPanel, setQuick } = useShop()
  const admin = /^\/admin(?:\/|$)/.test(location.pathname)
  useEffect(() => {
    if (location.hash) return
    window.scrollTo({ left: 0, top: 0, behavior: 'instant' })
    setPanel(null); setQuick(null)
    const segment = location.pathname.split('/').filter(Boolean).at(-1)
    document.title = admin ? `Admin — ${brand.fullName}` : segment ? segment.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + ' — ' + brand.name : brand.fullName
  }, [location.pathname, location.hash, admin, setPanel, setQuick])
  useEffect(() => {
    if (admin) return
    track('visit')
    if (location.pathname === '/checkout') track('checkout')
  }, [admin, location.pathname, track])

  const view = (node: ReactNode) => <Suspense fallback={<Loading />}>{node}</Suspense>
  if (admin) return <RouteBoundary><Routes><Route path="/admin/*" element={view(<Admin />)} /></Routes></RouteBoundary>
  return <div className="storefront" data-market={country.code}>
    <a href="#main" className="skip-link">Skip to content</a>
    <Header />
    <main id="main" tabIndex={-1}>
      <div className="route-content" key={location.pathname}>
        <RouteBoundary><Routes>
          <Route index element={<Home />} />
          <Route path="collections" element={view(<Collections />)} />
          <Route path="collections/:collection" element={view(<Catalogue />)} />
          <Route path="edits/:city?" element={view(<CityEdits />)} />
          <Route path="jewellery" element={view(<Catalogue />)} />
          <Route path="jewellery/:product" element={view(<ProductPage />)} />
          <Route path="precious-metal-rates" element={view(<Market />)} />
          <Route path="bag" element={view(<Bag />)} />
          <Route path="checkout" element={view(<Checkout />)} />
          <Route path="order-confirmation/:order" element={view(<Confirmation />)} />
          <Route path="wishlist" element={view(<Wishlist />)} />
          <Route path="account/sign-in" element={view(<SignIn />)} />
          <Route path="account/create" element={view(<SignIn create />)} />
          <Route path="account/:section?" element={view(<Account />)} />
          <Route path="bespoke" element={view(<Bespoke />)} />
          <Route path="maison" element={view(<Maison />)} />
          <Route path="support/:topic?" element={view(<Support />)} />
          <Route path="legal/:policy?" element={view(<Legal />)} />
          <Route path="*" element={<div className="section-shell"><Empty title="This page could not be found" to="/" action="Return to the Maison">Continue to the Maison’s homepage.</Empty></div>} />
        </Routes></RouteBoundary>
      </div>
    </main>
    <Footer /><SupportWidget /><ShopPanels />
    {quick && <Suspense><QuickView /></Suspense>}
    <div className="toast-layer" role="status" aria-live="polite">{notice && <div className="toast" key={notice.id}>{notice.message}</div>}</div>
  </div>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><MotionConfig reducedMotion="user"><LazyMotion features={loadMotion} strict><BrowserRouter><CommerceProvider><ShopProvider><App /></ShopProvider></CommerceProvider></BrowserRouter></LazyMotion></MotionConfig></StrictMode>,
)
