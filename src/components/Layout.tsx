import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { ChevronDown, ChevronRight, CircleHelp, Globe2, Heart, Menu, MessageCircle, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { collections, countries, currencies, languages, matchesProductSearch, nav, type CountryCode, type Currency, type Language } from '../data'
import { lineKey, useShop, type BagLine, type Preferences } from '../shop'
import { useCommerce } from '../commerce'
import { brand } from '../brand'
import { Empty, Modal, Photograph, Quantity, Select, Wordmark } from './Common'

const menus = {
  Jewellery: [
    { label: 'All jewellery', to: '/jewellery' },
    ...['Necklaces', 'Rings', 'Bracelets', 'Earrings'].map(label => ({ label, to: `/jewellery?category=${label}` })),
    { label: 'Gemstone jewellery', to: '/jewellery?edit=gemstone' },
    { label: 'Men’s jewellery', to: '/jewellery?edit=men' },
    { label: 'Custom jewellery', to: '/bespoke' },
  ],
  Gold: ['24K', '22K', '18K', '14K'].map(label => ({ label: label + ' gold', to: `/collections/gold?purity=${label}` })),
  Silver: ['Necklaces', 'Rings', 'Bracelets', 'Earrings'].map(label => ({ label: 'Silver ' + label.toLowerCase(), to: `/collections/silver?category=${label}` })),
  Diamonds: [
    { label: 'Natural diamonds', to: '/collections/diamonds?diamond=Natural' },
    { label: 'Lab-grown diamonds', to: '/collections/diamonds?diamond=Lab-grown' },
    { label: 'Engagement rings', to: '/collections/diamonds?category=Rings' },
    { label: 'Bridal jewellery', to: '/collections/bridal' },
  ],
  Collections: [...collections.map(item => ({ label: item.title, to: `/collections/${item.slug}` })), { label: 'The City Edits', to: '/edits' }],
} satisfies Record<string, { label: string; to: string }[]>

const menuImages: Record<keyof typeof menus, string> = {
  Jewellery: 'collection-everyday.webp',
  Gold: 'collection-gold.webp',
  Silver: 'collection-silver.webp',
  Diamonds: 'collection-diamonds.webp',
  Collections: 'collection-signature.webp',
}

export function Header() {
  const { preferences, country, count, wishlist, setPanel } = useShop()
  const location = useLocation()
  const header = useRef<HTMLElement>(null)
  const hoverTimeout = useRef<number | undefined>(undefined)
  const newArrivals = new URLSearchParams(location.search).get('edit') === 'new'
  const home = location.pathname === '/'
  const jewellery = location.pathname === '/jewellery' || location.pathname.startsWith('/jewellery/')
  const [scrolled, setScrolled] = useState(false)
  const [openMenu, setOpenMenu] = useState('')
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 28)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    setOpenMenu('')
    return () => window.clearTimeout(hoverTimeout.current)
  }, [location])
  useEffect(() => {
    if (!openMenu) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpenMenu('')
    }
    function dismissWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      window.clearTimeout(hoverTimeout.current)
      if (document.activeElement?.closest('.desktop-nav')) {
        event.preventDefault()
        header.current?.querySelector<HTMLButtonElement>('.nav-expand[aria-expanded="true"]')?.focus()
      }
      setOpenMenu('')
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissWithEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissWithEscape)
    }
  }, [openMenu])

  function closeMenu() {
    window.clearTimeout(hoverTimeout.current)
    setOpenMenu('')
  }

  function openPanel(panel: 'menu' | 'region' | 'search' | 'bag') {
    closeMenu()
    setPanel(panel)
  }

  return <header ref={header} className={`site-header${home ? ' header-home' : ''}${home && !scrolled ? ' header-over-hero' : ''}`}
    onPointerLeave={event => {
      if (event.pointerType === 'mouse' && !document.activeElement?.closest('.mega-menu')) closeMenu()
    }}>
    <div className="header-shell">
      <div className="header-main">
        <div className="header-left">
          <button type="button" className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => openPanel('menu')}><Menu size={21} strokeWidth={1.6} /></button>
          <button type="button" className="region-button" aria-label={`${country.label} / ${preferences.currency}`} onClick={() => openPanel('region')}>
            <Globe2 size={16} strokeWidth={1.55} aria-hidden="true" />
            <span className="header-market"><span className="header-country">{country.label}</span><span className="header-currency">{preferences.currency}</span></span>
            <ChevronDown className="region-chevron" size={12} aria-hidden="true" />
          </button>
        </div>
        <Link to="/" className="brand" aria-label={brand.name + ' home'}><Wordmark /></Link>
        <div className="header-tools">
          <button type="button" className="icon-button" aria-label="Search" onClick={() => openPanel('search')}><Search size={18} strokeWidth={1.65} /></button>
          <Link className="icon-button header-account" aria-label="Account" to="/account"><UserRound size={18} strokeWidth={1.65} /></Link>
          <Link className="icon-button header-wishlist" aria-label={`Wishlist, ${wishlist.length} items`} to="/wishlist"><Heart size={18} strokeWidth={1.65} />{wishlist.length > 0 && <span className="icon-count" aria-hidden="true">{wishlist.length}</span>}</Link>
          <button type="button" className="icon-button" aria-label={`Shopping bag, ${count} items`} onClick={() => openPanel('bag')}><ShoppingBag size={18} strokeWidth={1.65} />{count > 0 && <span className="icon-count" aria-hidden="true">{count}</span>}</button>
        </div>
      </div>
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map(item => {
          const menuName = item.name as keyof typeof menus
          const links = menus[menuName]
          const expanded = openMenu === item.name
          const menuId = `nav-panel-${item.name.toLowerCase().replaceAll(' ', '-')}`
          return <div key={item.name} className="nav-slot" onPointerEnter={event => {
            if (event.pointerType !== 'mouse' || document.activeElement?.closest('.mega-menu')) return
            window.clearTimeout(hoverTimeout.current)
            if (links) hoverTimeout.current = window.setTimeout(() => setOpenMenu(item.name), 120)
            else setOpenMenu('')
          }} onPointerLeave={() => window.clearTimeout(hoverTimeout.current)}
            onBlur={event => {
              if (expanded && !event.currentTarget.contains(event.relatedTarget)) closeMenu()
            }}>
            {item.name === 'New Arrivals' || item.name === 'Jewellery'
              ? <Link to={item.to} aria-current={jewellery && (newArrivals === (item.name === 'New Arrivals')) ? 'page' : undefined}>{item.name}</Link>
              : <NavLink to={item.to} end>{item.name}</NavLink>}
            {links && <button type="button" className="nav-expand" aria-label={`Explore ${item.name} menu`} aria-expanded={expanded} aria-controls={expanded ? menuId : undefined} onClick={() => {
              window.clearTimeout(hoverTimeout.current)
              setOpenMenu(current => current === item.name ? '' : item.name)
            }}><ChevronDown size={12} aria-hidden="true" /></button>}
            {expanded && links && <div className="mega-menu" id={menuId}>
              <div className="mega-inner">
                <div><h2>{item.name}</h2><div className="mega-links">{links.map(link => <Link to={link.to} key={link.to}>{link.label}</Link>)}</div></div>
                <Link to={item.to} className="mega-image" aria-label={`Browse ${item.name}`}><Photograph file={menuImages[menuName]} alt="" /></Link>
              </div>
            </div>}
          </div>
        })}
      </nav>
    </div>
  </header>
}

export function RegionFields({ value, onChange, prefix }: { value: Preferences; onChange: (value: Preferences) => void; prefix: string }) {
  return <div className="field-stack">
    <div className="field"><label htmlFor={prefix + '-country'}>Shopping destination</label><Select id={prefix + '-country'} value={value.country} options={countries.map(item => ({ value: item.code, label: item.label }))} onChange={code => {
      const country = countries.find(item => item.code === code)!
      onChange({ ...value, country: country.code, currency: country.currency })
    }} /></div>
    <div className="field"><label htmlFor={prefix + '-currency'}>Display currency</label><Select id={prefix + '-currency'} value={value.currency} options={Object.keys(currencies).map(item => ({ value: item, label: item }))} onChange={currency => onChange({ ...value, currency: currency as Currency })} /></div>
    <div className="field"><label htmlFor={prefix + '-language'}>Checkout language</label><Select id={prefix + '-language'} value={value.language} options={languages.map(item => ({ value: item, label: item }))} onChange={language => onChange({ ...value, language: language as Language })} /></div>
  </div>
}

function RegionPanel({ close }: { close: () => void }) {
  const { preferences, setPreferences, notify } = useShop()
  const [draft, setDraft] = useState(preferences)
  const selected = countries.find(item => item.code === draft.country)!
  return <Modal title="International shopping" close={close}><form onSubmit={event => {
    event.preventDefault(); setPreferences(draft); notify(`Shopping destination set to ${selected.label}`); close()
  }} className="modal-form">
    <p>Choose where you’re shopping to see indicative prices and delivery estimates for your destination.</p>
    <RegionFields value={draft} onChange={setDraft} prefix="region" />
    <p className="small">Demo delivery to {selected.label} in {selected.days} business days. Exchange rates are simulated. Language applies to checkout and order confirmation.</p>
    <button className="button primary full" type="submit">Save preferences</button>
  </form></Modal>
}

function SearchPanel({ close }: { close: () => void }) {
  const { products } = useShop()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const needle = query.trim()
  const matches = needle ? products.filter(product => matchesProductSearch(product, needle)).slice(0, 4) : []
  return <Modal title="Search the Maison" close={close} wide><form className="search-form" onSubmit={event => { event.preventDefault(); navigate(needle ? `/jewellery?q=${encodeURIComponent(query.trim())}` : '/jewellery'); close() }}>
    <label className="sr-only" htmlFor="site-search">Search jewellery</label><Search size={20} /><input id="site-search" type="search" placeholder="Search jewellery, metals or collections" value={query} onChange={event => setQuery(event.target.value)} autoFocus />
    <button type="submit" className="button primary">Search</button>
  </form>
  {needle ? <div className="search-results" aria-live="polite">{matches.length ? matches.map(product => <Link key={product.id} to={`/jewellery/${product.id}`} onClick={close}><Photograph file={product.image} alt="" /><span>{product.name}<small>{product.purity} {product.metal.toLowerCase()}</small></span><ChevronRight size={15} /></Link>) : <p>No matching pieces. Try a metal, purity or jewellery type.</p>}</div>
    : <div className="search-suggestions">{collections.slice(0, 4).map(item => <Link key={item.slug} to={`/collections/${item.slug}`} onClick={close}>{item.title}</Link>)}</div>}
  </Modal>
}

export function BagItem({ line, saved = false, drawer = false }: { line: BagLine; saved?: boolean; drawer?: boolean }) {
  const { money, price, country, update, save, restore, removeSaved, setPanel, findProduct, listing } = useShop()
  const product = findProduct(line.id)
  if (!product) return <article className="bag-item"><span /><p>A piece is no longer available.</p><button className="text-link" type="button" onClick={() => saved ? removeSaved(line) : update(line, 0)}>Remove</button></article>
  const unitPrice = price(product)
  const active = listing(product.id)?.status === 'active'
  return <article className="bag-item">{active ? <Link to={`/jewellery/${product.id}`} onClick={() => setPanel(null)}><Photograph file={product.image} alt={product.name} /></Link> : <span><Photograph file={product.image} alt={product.name} /></span>}
    <div className="bag-item-copy">{active ? <Link className="product-name" to={`/jewellery/${product.id}`} onClick={() => setPanel(null)}>{product.name}</Link> : <span className="product-name">{product.name}</span>}<p>{line.color} · {line.size}</p><p>{active ? money(unitPrice) + ' each' : 'Unavailable'}</p>
      {!drawer && !saved && <p className="small">{product.availability === 'Made to order' ? 'Atelier lead time 2–3 weeks, then ' : 'Estimated delivery in '}{country.days} business days</p>}
      <div className="bag-actions">{saved ? <button type="button" className="text-link" onClick={() => restore(line)}>Move to bag</button> : <><Quantity value={line.quantity} onChange={quantity => update(line, quantity)} label={`${product.name} quantity`} /><button type="button" className="text-link" onClick={() => save(line)}>Save for later</button></>}
        <button type="button" className="text-link" onClick={() => saved ? removeSaved(line) : update(line, 0)}>Remove</button>
      </div>
    </div><strong>{money(unitPrice * line.quantity)}</strong>
  </article>
}

export function ShopPanels() {
  const { panel, setPanel, bag, count, subtotal, money, country } = useShop()
  const close = () => setPanel(null)
  if (panel === 'region') return <RegionPanel close={close} />
  if (panel === 'search') return <SearchPanel close={close} />
  if (panel === 'menu') return <Modal title="Explore the Maison" close={close} drawer="start">
    <nav className="mobile-nav" aria-label="Mobile navigation">{nav.map(item => <Link to={item.to} key={item.name} onClick={close}>{item.name}<ChevronRight size={17} /></Link>)}
      <Link to="/edits" onClick={close}>The City Edits<ChevronRight size={17} /></Link>
      <Link to="/precious-metal-rates" onClick={close}>Precious metal rates<ChevronRight size={17} /></Link>
      <Link to="/wishlist" onClick={close}>Wishlist <Heart size={17} /></Link><Link to="/account" onClick={close}>Account <UserRound size={17} /></Link>
      <button type="button" onClick={() => setPanel('region')}>Shopping in {country.label} <Globe2 size={17} /></button>
    </nav></Modal>
  if (panel === 'bag') return <Modal title={`Your bag (${count})`} close={close} drawer>
    {bag.length ? <><div className="drawer-lines">{bag.map(line => <BagItem drawer key={lineKey(line)} line={line} />)}</div><div className="drawer-summary">
      <div className="total-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p className="small">Delivery, duties and taxes are estimated at checkout.</p>
      <Link className="button primary full" to="/checkout" onClick={close}>Continue to checkout</Link><Link className="button outline full" to="/bag" onClick={close}>View shopping bag</Link>
    </div></> : <div onClick={event => { if ((event.target as HTMLElement).closest('a')) close() }}><Empty title="Your bag is empty">Discover a piece to make your own.</Empty><Link className="text-link" to="/bag" onClick={close}>View saved pieces and bag</Link></div>}
  </Modal>
  return null
}

const footerGroups = [
  { title: 'Client Care', links: [['Contact', '/support/contact'], ['Book an Appointment', '/support/consultation'], ['Jewellery Care', '/support/jewellery-care'], ['Shipping and Returns', '/support/shipping'], ['International Shopping', '/support/international'], ['Frequently Asked Questions', '/support/faq']] },
  { title: 'The Maison', links: [['Our Story', '/maison'], ['The City Edits', '/edits'], ['Authenticity', '/support/authenticity'], ['Bespoke Consultation', '/bespoke'], ['Precious Metal Rates', '/precious-metal-rates'], ['Instagram and Pinterest', '/support/social']] },
]

export function Footer() {
  const [subscribed, setSubscribed] = useState(false)
  const [error, setError] = useState('')
  const { recordRequest } = useCommerce()
  const { country, preferences, setPanel } = useShop()
  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim().toLowerCase()
    const result = recordRequest({ name: '', contact: email, kind: 'Newsletter', summary: 'Demo newsletter subscription' })
    if (!result.ok) { setError(result.error); return }
    setSubscribed(true)
  }
  return <footer className="site-footer">
    <div className="footer-inner"><div className="footer-grid">
      <div className="footer-brand"><Link to="/" aria-label={brand.name + ' home'}><Wordmark /></Link><p>Gold, diamonds and bespoke jewellery.</p><button className="region-button" onClick={() => setPanel('region')}><Globe2 size={15} /> {country.label} / {preferences.currency}</button></div>
      {footerGroups.map(group => <div className="footer-links" key={group.title}><h2>{group.title}</h2>{group.links.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}</div>)}
      <div className="footer-newsletter"><h2>Letters from the Maison</h2><p>Collection releases and stories from the atelier.</p>
        {subscribed ? <p role="status">Your example subscription was recorded.</p> : <form onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">Example newsletter email</label><input id="newsletter-email" name="email" type="email" placeholder="Example email address" required /><button type="submit" aria-label="Subscribe to Hiranya letters"><ChevronRight size={19} /></button></form>}
        {error && <p role="alert">{error}</p>}
      </div>
    </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {brand.fullName} · Demo storefront</span><nav aria-label="Footer links"><Link to="/legal/privacy">Privacy Policy</Link><Link to="/legal/terms">Terms and Conditions</Link><Link to="/legal/cookies">Cookies</Link><Link to="/legal">All policies</Link><Link to="/admin">Demo admin</Link></nav></div></div>
  </footer>
}

const supportAnswers = {
  'Delivery estimates': 'Estimated delivery appears on each product page and updates with your shopping destination.',
  'Caring for my jewellery': 'Store each piece separately in a soft lined box. Use a dry polishing cloth for routine care.',
  'Design a bespoke piece': 'Start a design consultation to choose materials, discuss an occasion and share your inspiration.',
}

export function SupportWidget() {
  const [open, setOpen] = useState(false)
  const [answer, setAnswer] = useState('')
  return <aside className="support-widget" aria-label="Client care">
    <AnimatePresence>{open && <motion.div className="support-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} id="client-care-panel">
      <div className="support-heading"><CircleHelp size={18} /><h2>Client care</h2></div><p>Browse a question or explore support. Responses are simulated.</p>
      {Object.entries(supportAnswers).map(([question, response]) => <button key={question} onClick={() => setAnswer(response)} type="button">{question}</button>)}
      {answer && <p className="support-answer" role="status">{answer}</p>}<Link className="text-link" to="/support" onClick={() => setOpen(false)}>Visit client care</Link>
    </motion.div>}</AnimatePresence>
    <button className="support-launcher" type="button" aria-label={open ? 'Close client care' : 'Open client care'} aria-expanded={open} aria-controls={open ? 'client-care-panel' : undefined} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <MessageCircle size={20} />}</button>
  </aside>
}

export function CountryField({ value, onChange, id }: { value: CountryCode; onChange: (code: CountryCode) => void; id: string }) {
  return <div className="field"><label htmlFor={id}>Country or region</label><select id={id} autoComplete="country" value={value} onChange={event => onChange(event.target.value as CountryCode)}>{countries.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}</select></div>
}
