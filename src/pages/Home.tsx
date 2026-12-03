import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, BadgeCheck, CalendarDays, ChevronRight, Diamond, Gift, Gem, Globe2, HandHeart, LockKeyhole, MoveDownRight, MoveUpRight, Ruler, ShieldCheck } from 'lucide-react'
import { collections, type Collection } from '../data'
import { tickerRates, ounce, utcTime } from '../services'
import { useShop } from '../shop'
import { DisplayHeading, FlipText, ImageDepth, Photograph, ProductCard, Reveal } from '../components/Common'
import { CityEditsSection } from '../components/CityEditCards'
import SakuraEditorialPoster from '../components/ui/sakura-editorial-poster'
import { usePointerDepth } from '../components/usePointerDepth'
import { brand } from '../brand'
import { cityEdits } from '../cityEdits'

export function MarketTicker() {
  const { money, market, preferences, setPanel } = useShop()
  return <section className="market-ticker" aria-label="Precious metal reference rates">
    <div className="ticker-inner">
      <div className="ticker-title"><span className="ticker-dot" /><h2>Precious Metal Reference Rates</h2><span className="demo-tag">Demo data</span></div>
      <div className="ticker-main" role="group" aria-label="Reference rates by metal and unit">{tickerRates.map(item => {
        const { usdPerOunce, change } = market.rates[item.metal]
        const converted = usdPerOunce * item.fineness / (item.unit === 'g' ? ounce : 1)
        return <div className="ticker-rate" key={item.name}><span>{item.name} <span className="ticker-unit">/ {item.unit}</span></span><strong>{money(converted, converted < 10 ? 2 : 0)}</strong><span className={change > 0 ? 'rate-up' : 'rate-down'}>{change > 0 ? <MoveUpRight size={12} /> : <MoveDownRight size={12} />}{change > 0 ? '+' : ''}{change.toFixed(2)}%</span></div>
      })}</div>
      <div className="ticker-end"><Link className="ticker-link" to="/precious-metal-rates">Market overview <ChevronRight size={14} /></Link><button type="button" className="ticker-currency" onClick={() => setPanel('region')}>{preferences.currency} <ChevronRight size={12} /></button></div>
    </div>
    <div className="ticker-meta"><time dateTime={new Date(market.timestamp).toISOString()}>Refreshed {utcTime(market.timestamp)}</time><span>Simulated session</span></div>
  </section>
}

const collectionTitles = {
  gold: 'Gold',
  diamonds: 'Diamonds',
  silver: 'Silver',
  bridal: 'Bridal',
  everyday: 'Everyday',
  signature: 'Signature',
} satisfies Record<Collection, string>

function CollectionCard({ item }: { item: typeof collections[number] }) {
  const depth = usePointerDepth<HTMLAnchorElement>()
  return <article className="collection-card">
    <Link to={`/collections/${item.slug}`} aria-label={`Explore ${item.title}`} className="collection-link depth-card" {...depth}>
      <SakuraEditorialPoster title={collectionTitles[item.slug]} className="collection-visual"
        scene={<ImageDepth interactive={false}><Photograph file={item.image} mobile={item.image.replace('.webp', '-small.webp')} alt={item.alt} /></ImageDepth>}>
        <span className="collection-arrow" aria-hidden="true"><ArrowUpRight size={18} strokeWidth={1.4} /></span>
      </SakuraEditorialPoster>
      <div className="collection-caption"><h3><span className="depth-card-title">{item.title}</span></h3><p>{item.description}</p></div>
    </Link>
  </article>
}

export function CollectionGrid() {
  return <div className="collection-grid">{collections.map(item => <CollectionCard key={item.slug} item={item} />)}</div>
}

const services = [
  [BadgeCheck, 'Certified precious metals'], [Diamond, 'Authentic diamonds'], [LockKeyhole, 'Secure international checkout'],
  [ShieldCheck, 'Insured delivery'], [Gem, 'Transparent pricing'], [HandHeart, 'Dedicated client care'],
] as const

const maisonServices = [
  { icon: CalendarDays, title: 'Private appointment', copy: 'A considered conversation for sizing, gifting or a first bespoke idea.', to: '/support/consultation', action: 'Book a consultation' },
  { icon: Gift, title: 'Gift presentation', copy: 'Add a message and choose a presentation moment worthy of the piece.', to: '/support/contact', action: 'Plan a gift' },
  { icon: Ruler, title: 'Size and fit', copy: 'Use the piece-specific guide before you place an order across borders.', to: '/jewellery', action: 'Explore sizing' },
  { icon: Globe2, title: 'International delivery', copy: 'Preview duties, taxes and delivery timing for your destination.', to: '/support/international', action: 'See destinations' },
] as const

export default function Home() {
  const heroDepth = usePointerDepth<HTMLElement>()
  const featureDepth = usePointerDepth<HTMLAnchorElement>()
  const { country, products } = useShop()
  const edit = cityEdits.find(item => item.destination.code === country.code)
  const spotlight = products.find(product => product.id === 'solstice-collar' && product.metal === 'Gold')
  const signaturePair = products.filter(product => product.id === 'etoile-solitaire' || product.id === 'lune-sculptural-hoops')
  return <>
    <section className={`hero${edit ? ' hero--city' : ''}`} {...heroDepth}>
      <div className="hero-media"><Photograph file={edit?.image ?? 'campaign-velvet.webp'} mobile={edit?.mobile ?? 'campaign-velvet-mobile.webp'}
        alt={edit?.alt ?? 'A sculptural gold collar and earrings in a burgundy velvet salon'} className="hero-photo" priority /></div>
      <div className="hero-shade" />
      <div className="hero-content">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><span />{brand.fullName}</p>
          <h1 className="hero-heading"><span className="depth-lettering"><FlipText eager>The art of<br /><em>timeless beauty.</em></FlipText></span></h1>
          <p className="hero-subtitle">{edit?.summary ?? 'Jewellery that transcends generations.'}</p>
          {!edit && <p className="hero-summary">Sculptural gold, diamonds and coloured stones, considered from the first sketch to the final polish.</p>}
          <div className="hero-actions">
            {edit ? <Link className="button champagne" to={edit.path}>{edit.title}</Link> : <Link className="button champagne" to="/collections">Explore Collections</Link>}
            {edit ? <Link className="button ghost" to="/collections">Explore Collections</Link> : <Link className="button ghost" to="/maison">Discover Our Story</Link>}
          </div>
        </div>
      </div>
      {!edit && spotlight && <Link className="hero-piece" to={`/jewellery/${spotlight.id}`}><span>Featured in the campaign</span><strong>{spotlight.name}</strong><ChevronRight size={16} aria-hidden="true" /></Link>}
      <button type="button" aria-label="Scroll to collections" className="hero-scroll" onClick={() => document.getElementById('discover')?.scrollIntoView({ block: 'start' })}><ArrowDown size={16} /></button>
    </section>
    <MarketTicker />
    <section className="section-shell home-collections" id="discover">
      <Reveal className="section-title center"><DisplayHeading as="h2">Discover our collections</DisplayHeading><div className="title-rule" aria-hidden="true"><span /></div></Reveal>
      <CollectionGrid />
    </section>
    <CityEditsSection />
    <section className="signature-section">
      <div className="section-shell">
        <Reveal className="section-title split-title"><DisplayHeading as="h2">Signature pieces</DisplayHeading><Link className="text-link" to="/jewellery">View all jewellery</Link></Reveal>
        {spotlight ? <div className="signature-edit">
          <article className="signature-feature">
            <Link to={`/jewellery/${spotlight.id}`} className="depth-card" aria-labelledby="signature-spotlight-title" {...featureDepth}>
              <SakuraEditorialPoster title={spotlight.name.trim().split(/\s+/)[0]} variant="feature"
                scene={<ImageDepth interactive={false}><Photograph file="solstice-velvet.webp" mobile="solstice-velvet-small.webp" alt="Polished yellow gold collar on deep wine velvet" /></ImageDepth>}>
                <div className="signature-feature-copy">
                  <p className="eyebrow">{spotlight.purity} gold</p>
                  <h3 id="signature-spotlight-title">{spotlight.name}</h3>
                  <p>A continuous arc of polished gold, designed to sit close to the collarbone.</p>
                  <span className="text-link">Discover the collar <ArrowUpRight size={15} aria-hidden="true" /></span>
                </div>
              </SakuraEditorialPoster>
            </Link>
          </article>
          <div className="product-grid signature-pair">{signaturePair.map(product => <ProductCard key={product.id} product={product} editorial />)}</div>
        </div> : <div className="product-grid signature-grid">{products.slice(0, 4).map(product => <ProductCard key={product.id} product={product} editorial />)}</div>}
      </div>
    </section>
    <section className="editorial-split">
      <ImageDepth className="editorial-image"><Photograph file="atelier-velvet.webp" mobile="atelier-velvet-small.webp" alt="Jeweller examining a gold ring beside hand-drawn settings" /></ImageDepth>
      <Reveal className="editorial-copy"><p className="eyebrow">At the atelier</p><DisplayHeading as="h2">The hand behind the piece</DisplayHeading><p>A curve that follows the wrist. A setting that lets light reach the stone. At Hiranya, a piece takes shape through the details you notice when you wear it.</p><Link to="/maison" className="button outline">Discover Our Story</Link></Reveal>
    </section>
    <section className="editorial-split bespoke-banner">
      <Reveal className="editorial-copy"><p className="eyebrow">Bespoke design</p><DisplayHeading as="h2">Your vision.<br />Our craft.</DisplayHeading><p>Begin with a stone, a sketch or a piece you already treasure. Consider the metal, the proportions and how you want it to feel when worn.</p><Link to="/bespoke" className="button ghost">Create Your Bespoke Piece</Link></Reveal>
      <ImageDepth className="editorial-image"><Photograph file="maison.webp" mobile="maison-small.webp" alt="Sunlit stone arches in the Hiranya atelier" /></ImageDepth>
    </section>
    <section className="experience-section section-shell" aria-labelledby="experience-title">
      <Reveal className="section-title split-title"><div><p className="eyebrow">A considered way to buy</p><DisplayHeading as="h2">The Maison experience</DisplayHeading></div><p className="section-title-note">From the first question to the final ribbon, every touchpoint is designed to feel personal.</p></Reveal>
      <div className="experience-grid">{maisonServices.map(({ icon: Icon, title, copy, to, action }, index) => <Link className="experience-card" to={to} key={title}>
        <span className="experience-index">0{index + 1}</span><Icon size={22} strokeWidth={1.25} aria-hidden="true" /><h3>{title}</h3><p>{copy}</p><span className="text-link">{action}<ArrowUpRight size={15} aria-hidden="true" /></span>
      </Link>)}</div>
    </section>
    <section className="service-strip section-shell" aria-label="Illustrative client services">
      <div className="section-title center"><p className="eyebrow">Client care</p><h2>The Maison’s service standards</h2><p className="small">Illustrative services for this demonstration.</p></div>
      <div className="service-grid">{services.map(([Icon, title]) => <div key={title}><Icon size={24} strokeWidth={1.25} /><span>{title}</span></div>)}</div>
    </section>
  </>
}
