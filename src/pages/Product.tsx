import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Expand, Gem, Rotate3D, Truck } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { collections, type Product } from '../data'
import { breakdown, utcTime } from '../services'
import { useShop } from '../shop'
import { useCommerce } from '../commerce'
import { Breadcrumb, DisplayHeading, Empty, ImageDepth, Modal, Photograph, ProductCard, Quantity, Select, WishButton } from '../components/Common'

type SizeMeasurement = { size: string; measure: number }

function SizeGuide({ product, sizes, locale, close }: { product: Product; sizes: SizeMeasurement[]; locale: string; close: () => void }) {
  const ring = product.category === 'Rings'
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const lengthLabel = product.category === 'Bracelets' ? 'Bracelet length' : 'Necklace length'
  return <Modal title="Size guide" close={close}>
    <div className="size-guide">
      <p>{ring
        ? 'Measure straight across the inside of a round ring that fits the same finger. Compare the diameter below, or ask a jeweller to check your size with a ring gauge.'
        : 'Lay a piece that fits you flat and measure its length end to end, including the clasp if it has one.'}</p>
      <table>
        <caption>{product.name}</caption>
        <thead><tr><th scope="col">Size</th><th scope="col">{ring ? 'Inside circumference' : lengthLabel}</th><th scope="col">{ring ? 'Approx. inside diameter' : 'Approx. inches'}</th></tr></thead>
        <tbody>{sizes.map(({ size, measure }) => <tr key={size}>
          <th scope="row">{size}</th><td>{decimal.format(measure)} {ring ? 'mm' : 'cm'}</td>
          <td>{decimal.format(ring ? measure / Math.PI : measure / 2.54)} {ring ? 'mm' : 'in'}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </Modal>
}

function ProductOptions({ product, compact = false, onQuantityChange }: { product: Product; compact?: boolean; onQuantityChange?: (value: number) => void }) {
  const { country, add, listing } = useShop()
  const [size, setSize] = useState(product.sizes[0])
  const [color, setColor] = useState(product.colors[0])
  const [quantity, setQuantity] = useState(1)
  const [showMobileBuy, setShowMobileBuy] = useState(false)
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const controls = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = controls.current
    if (!node || compact) return
    const observer = new IntersectionObserver(([entry]) => {
      setShowMobileBuy(!entry.isIntersecting && entry.boundingClientRect.bottom < 0)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [compact])
  const prefix = compact ? 'quick' : 'product'
  const addPiece = () => add({ id: product.id, size, color, quantity })
  const offer = listing(product.id)
  const unavailable = offer?.status !== 'active' || (product.availability === 'Available' && offer.stock < 1)
  const sizePattern = product.category === 'Rings' ? /^EU (\d+(?:\.\d+)?)$/i : /^(\d+(?:\.\d+)?)\s*cm$/i
  const measurements = ['Rings', 'Bracelets', 'Necklaces'].includes(product.category) ? product.sizes.flatMap(size => {
    const match = sizePattern.exec(size)
    return match ? [{ size, measure: Number(match[1]) }] : []
  }) : []
  return <section className="product-options" aria-label="Choose your piece">
    <div className="form-grid">
      <div className="field"><label htmlFor={prefix + '-size'}>Size</label><Select id={prefix + '-size'} value={size} onChange={setSize} options={product.sizes.map(value => ({ value, label: value }))} /></div>
      <div className="field"><label htmlFor={prefix + '-colour'}>Metal colour</label><Select id={prefix + '-colour'} value={color} onChange={setColor} options={product.colors.map(value => ({ value, label: value }))} /></div>
    </div>
    {!compact && measurements.length > 0 && <button className="text-link size-guide-link" type="button" onClick={() => setShowSizeGuide(true)}>Size guide</button>}
    {showSizeGuide && <SizeGuide product={product} sizes={measurements} locale={`en-${country.code}`} close={() => setShowSizeGuide(false)} />}
    <div className="product-buy" ref={controls}><Quantity value={quantity} onChange={value => { setQuantity(value); onQuantityChange?.(value) }} /><button className="button primary" type="button" disabled={unavailable} onClick={addPiece}>{unavailable ? 'Unavailable' : 'Add to bag'}</button><WishButton product={product} /></div>
    {showMobileBuy && !unavailable && <div className="mobile-buy"><span>{product.name}</span><button className="button primary" type="button" onClick={addPiece}>Add to bag</button></div>}
    <p className="delivery-detail"><Truck size={17} /><span>{product.availability === 'Made to order' ? 'Made to order in 2–3 weeks, then ' : 'Estimated delivery: '}{country.days} business days to {country.label}.</span></p>
  </section>
}

function ProductGallery({ product }: { product: Product }) {
  const [view, setView] = useState(0)
  const [modal, setModal] = useState<'zoom' | 'depth' | null>(null)
  const [zoom, setZoom] = useState(false)
  const [angle, setAngle] = useState(0)
  const start = useRef<number | null>(null)
  const alternate = product.id === 'solstice-collar' ? 'solstice-alt.webp' : product.id === 'etoile-solitaire' ? 'etoile-alt.webp' : product.image
  const frames = [
    { file: product.image, name: 'Full view', className: '' },
    { file: alternate, name: alternate === product.image ? 'Detail view' : 'Alternate angle', className: alternate === product.image ? 'gallery-crop' : '' },
    { file: product.image, name: 'Macro detail', className: product.id === 'solstice-collar' ? 'gallery-macro gallery-collar-macro' : 'gallery-macro' },
    ...(product.id === 'solstice-collar' ? [{ file: 'solstice-velvet.webp', name: 'Velvet study', className: '' }] : []),
  ]
  const frame = frames[view]
  const move = (direction: number) => { setView((view + direction + frames.length) % frames.length); setZoom(false) }
  return <div className="product-gallery">
    <div className="gallery-stage" onTouchStart={event => { start.current = event.touches[0].clientX }} onTouchEnd={event => {
      if (start.current === null) return
      const distance = event.changedTouches[0].clientX - start.current
      if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1)
      start.current = null
    }}>
      <ImageDepth className="gallery-art">
        <AnimatePresence mode="wait" initial={false}><motion.div key={view} className="gallery-motion" initial={{ opacity: 0.75 }} animate={{ opacity: 1 }} exit={{ opacity: 0.6 }} transition={{ duration: 0.18 }}>
          <Photograph file={frame.file} alt={`${product.name}, ${frame.name.toLowerCase()}`} className={frame.className} priority />
        </motion.div></AnimatePresence>
      </ImageDepth>
      <button className="icon-button gallery-expand" type="button" onClick={() => setModal('zoom')} aria-label="Open full-screen gallery"><Expand size={18} /></button>
      <button className="icon-button gallery-previous" type="button" onClick={() => move(-1)} aria-label="Previous image"><ChevronLeft size={23} /></button>
      <button className="icon-button gallery-next" type="button" onClick={() => move(1)} aria-label="Next image"><ChevronRight size={23} /></button>
    </div>
    <div className="gallery-thumbs">{frames.map((item, index) => <button key={item.name} type="button" aria-label={item.name} aria-pressed={view === index} onClick={() => setView(index)}><Photograph file={item.file} alt="" className={item.className} /></button>)}
      <button className="orbit-button" type="button" onClick={() => { setAngle(0); setModal('depth') }} aria-label="Open photo depth preview"><Rotate3D size={22} /><span>Depth</span></button>
    </div>
    {modal && <Modal title={modal === 'depth' ? 'Photo depth preview' : product.name} wide close={() => { setModal(null); setZoom(false) }}>
      {modal === 'depth' ? <div className="orbit-preview">
        <div className="orbit-photo"><div className="orbit-plane" style={{ transform: `rotateY(${angle}deg)` }}><Photograph file={frame.file} alt={`${product.name}, ${frame.name.toLowerCase()}`} /></div></div>
        <div className="orbit-control"><label htmlFor="photo-angle">Tilt the photograph</label><output htmlFor="photo-angle" aria-hidden="true">{angle}°</output><input id="photo-angle" type="range" min={-24} max={24} value={angle} onChange={event => setAngle(event.target.valueAsNumber)} /></div>
        <button className="button outline" type="button" onClick={() => setModal('zoom')}>Open image gallery</button>
      </div>
        : <><button type="button" className={`zoom-photo ${zoom ? 'zoomed' : ''}`} aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => setZoom(!zoom)}><Photograph file={frame.file} alt={`${product.name}, ${frame.name.toLowerCase()}`} className={frame.className} priority /></button>
          <div className="modal-gallery-controls"><button className="icon-button" type="button" aria-label="Previous gallery image" onClick={() => move(-1)}><ChevronLeft size={22} /></button><span aria-live="polite">{frame.name} · {view + 1} / {frames.length}</span><button className="icon-button" type="button" aria-label="Next gallery image" onClick={() => move(1)}><ChevronRight size={22} /></button></div></>}
    </Modal>}
  </div>
}

export function PriceBreakdown({ product, quantity }: { product: Product; quantity: number }) {
  const { country, money, market } = useShop()
  const detail = breakdown(product, country, market)
  const lineAmount = (amount: number) => money(amount * quantity, 2)
  const rows: [string, string][] = [
    [`${product.metal} purity`, product.purity],
    [`Net ${product.metal.toLowerCase()} weight`, `${(product.net * quantity).toLocaleString(undefined, { maximumFractionDigits: 2 })} g`],
    ['Pure metal reference rate / g', money(detail.reference, 2)],
    ['Metal value at stated purity', lineAmount(detail.value)],
    [product.diamond ? 'Setting workmanship' : 'Making charges', lineAmount(product.making)],
    [product.diamond ? 'Diamond value' : 'Gemstone value', lineAmount(product.stoneValue)],
    ['Maison retail adjustment', lineAmount(detail.settingAdjustment)],
    [quantity === 1 ? 'Indicative piece price' : 'Indicative subtotal', lineAmount(detail.price)],
    ['Estimated import duties', lineAmount(detail.duties)],
    ['Estimated taxes', lineAmount(detail.tax)],
  ]
  return <div className="price-breakdown">
    <div className="price-breakdown-heading"><Gem size={20} /><h2>Indicative price breakdown</h2><span className="demo-tag">Demo data</span></div>
    <p>Estimate for {quantity} {quantity === 1 ? 'piece' : 'pieces'} based on simulated rates for {country.label}. Delivery is estimated separately.</p>
    <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}<div className="estimate-total"><dt>Indicative total</dt><dd>{lineAmount(detail.total)}</dd></div></dl>
    <p className="small">Reference refreshed {utcTime(market.timestamp)}. Figures are illustrative.</p><Link to="/precious-metal-rates" className="text-link">Explore precious metal rates</Link>
  </div>
}

function Specifications({ product }: { product: Product }) {
  return <dl className="spec-list"><div><dt>Metal and fineness</dt><dd>{product.metal} · {product.purity}</dd></div><div><dt>Net metal weight</dt><dd>{product.net} g</dd></div><div><dt>Gross weight</dt><dd>{product.gross} g</dd></div>{product.stone && <div><dt>Gemstone</dt><dd>{product.stone}</dd></div>}{product.diamond && <>
    <div><dt>Diamond type and weight</dt><dd>{product.diamond.type} · {product.diamond.carat} ct</dd></div><div><dt>Cut</dt><dd>{product.diamond.cut}</dd></div><div><dt>Colour and clarity</dt><dd>{product.diamond.colour} · {product.diamond.clarity}</dd></div><div><dt>Report</dt><dd>{product.diamond.report}</dd></div></>}</dl>
}

function ProductDetails({ product }: { product: Product }) {
  return <div className="product-details">
    <details open><summary>Product description</summary><p>{product.description}</p></details>
    <details><summary>Materials and specifications</summary><Specifications product={product} /></details>
    <details><summary>Craftsmanship</summary><p>The atelier concept pairs the natural character of {product.metal.toLowerCase()} with individually finished edges and carefully balanced proportions.</p></details>
    <details><summary>Certification information</summary><p>The specifications illustrate how fineness, stone reports and authenticity documents would accompany a piece in a production store.</p><Link className="text-link" to="/support/authenticity">Read about authenticity</Link></details>
    <details><summary>Jewellery care</summary><p>Keep your piece in a soft pouch, away from chemicals and other jewellery. Wipe gently with a clean, dry cloth.</p><Link className="text-link" to="/support/jewellery-care">See the full care guide</Link></details>
    <details><summary>Shipping and returns</summary><p>Preview destination-specific delivery, import duties and taxes at checkout. Made-to-order pieces include an atelier lead time.</p><Link className="text-link" to="/support/returns">Read about returns</Link></details>
    <details><summary>Frequently asked questions</summary><p>Client care can help you choose a size, understand materials, and explore custom finishes in this demonstration.</p><Link className="text-link" to="/support/faq">View frequently asked questions</Link></details>
  </div>
}

function MaisonServiceNotes() {
  return <aside className="product-service-notes" aria-label="Maison services">
    <div className="product-service-heading"><p className="eyebrow">Client care</p><h2>Considered from first click to final polish.</h2></div>
    <div className="product-service-list">
      <Link to="/support/consultation"><span>01</span><strong>Book a private appointment</strong><small>Discuss fit, gifting and custom details.</small></Link>
      <Link to="/support/international"><span>02</span><strong>International delivery</strong><small>Preview destination timing, duties and taxes.</small></Link>
      <Link to="/support/jewellery-care"><span>03</span><strong>Care for your piece</strong><small>Keep its finish luminous for generations.</small></Link>
    </div>
    <p className="small">Illustrative demo services. A production store would confirm availability before payment.</p>
  </aside>
}

export function QuickView() {
  const { quick, setQuick, money, country, market } = useShop()
  if (!quick) return null
  return <Modal title="Quick view" wide close={() => setQuick(null)}><div className="quick-grid">
    <Photograph file={quick.image} alt={quick.name} priority /><div><p className="eyebrow">{quick.purity} {quick.metal}</p><h3>{quick.name}</h3><p className="detail-price">{money(breakdown(quick, country, market).price)}</p><p>{quick.description}</p><ProductOptions product={quick} compact key={quick.id} />
      <Link className="text-link" to={`/jewellery/${quick.id}`} onClick={() => setQuick(null)}>View full details</Link>
    </div></div></Modal>
}

export default function ProductPage() {
  const { product: id } = useParams()
  const { money, country, market, products, listing } = useShop()
  const { track } = useCommerce()
  const [estimateQuantity, setEstimateQuantity] = useState(1)
  const product = products.find(item => item.id === id)
  useEffect(() => { if (product) track('view', product.id) }, [product, track])
  if (!product) return <div className="section-shell"><Empty title="Piece not found">Discover more pieces from the Maison.</Empty></div>
  const collection = collections.find(item => item.slug === product.collections[0])!
  const related = products.filter(item => item.id !== product.id && item.collections.some(slug => product.collections.includes(slug))).slice(0, 4)
  return <div className="section-shell product-page">
    <Breadcrumb items={[{ label: 'Jewellery', to: '/jewellery' }, { label: collection.title, to: `/collections/${collection.slug}` }, { label: product.name }]} />
    <div className="product-detail-grid">
      <ProductGallery product={product} key={product.id} />
      <div className="product-info"><Link className="eyebrow" to={`/collections/${collection.slug}`}>{collection.title}</Link><DisplayHeading>{product.name}</DisplayHeading>
        <span className="product-id">{product.sku} · {product.availability === 'Available' && listing(product.id)?.stock === 0 ? 'Out of stock' : product.availability}</span><p className="detail-price">{money(breakdown(product, country, market).price, 0, true)}</p><p className="small">Indicative piece price · Demo data</p>
        <p>{product.description}</p><Specifications product={product} /><ProductOptions product={product} key={product.id} onQuantityChange={setEstimateQuantity} /><MaisonServiceNotes />
      </div>
    </div>
    <div className="product-more"><ProductDetails product={product} key={product.id} /><PriceBreakdown product={product} quantity={estimateQuantity} /></div>
    <section className="related-section"><div className="section-title"><p className="eyebrow">From the Maison</p><h2>Similar pieces</h2></div><div className="product-grid signature-grid">{related.map(item => <ProductCard product={item} key={item.id} />)}</div></section>
  </div>
}
