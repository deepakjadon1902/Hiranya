import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import * as motion from 'motion/react-m'
import { ChevronDown, Heart, Minus, Plus, X } from 'lucide-react'
import { type Product } from '../data'
import { safeImageSource } from '../commerceStore'
import { brand } from '../brand'
import { useShop } from '../shop'
import { usePointerDepth } from './usePointerDepth'
import SakuraEditorialPoster from './ui/sakura-editorial-poster'

export function Photograph({ file, alt, className, priority = false, mobile }: { file: string; alt: string; className?: string; priority?: boolean; mobile?: string }) {
  const image = <img src={safeImageSource(file)} alt={alt} className={className} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding={priority ? 'auto' : 'async'} />
  return mobile ? <picture><source media="(max-width: 720px)" srcSet={safeImageSource(mobile)} />{image}</picture> : image
}

export function Wordmark() {
  return <span className="wordmark"><span>FINE JEWELS</span><strong>{brand.name.toUpperCase()}</strong></span>
}

export function ImageDepth({ children, className = '', interactive = true }: { children: ReactNode; className?: string; interactive?: boolean }) {
  const gestures = usePointerDepth<HTMLDivElement>()
  return <div className={`depth-image ${className}`} {...(interactive ? gestures : {})}><div className="depth-plane">{children}</div></div>
}

export function FlipText({ children, eager = false }: { children: ReactNode; eager?: boolean }) {
  const inner = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const element = inner.current
    if (eager || !element || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.dataset.flipped = 'true'
      observer.disconnect()
    }, { threshold: 0.25 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [eager])
  return <span ref={inner} className="heading-flip" data-flipped={eager ? 'true' : undefined}>{children}</span>
}

export function DisplayHeading({ children, as: Heading = 'h1' }: { children: ReactNode; as?: 'h1' | 'h2' }) {
  const gestures = usePointerDepth<HTMLHeadingElement>()
  return <Heading className="depth-title" {...gestures}><span className="depth-lettering"><FlipText>{children}</FlipText></span></Heading>
}

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -32px 0px' }} transition={{ duration: 0.5 }}>{children}</motion.div>
}

export function PageIntro({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return <header className="page-intro">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <DisplayHeading>{title}</DisplayHeading>
    {children && <div className="intro-copy">{children}</div>}
  </header>
}

export function Breadcrumb({ items, home = 'Home', label = 'Breadcrumb' }: { items: { label: string; to?: string }[]; home?: string; label?: string }) {
  return <nav className="breadcrumb" aria-label={label}><Link to="/">{home}</Link>{items.map(item => <span key={item.label}><span aria-hidden="true">/</span>{item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</span>)}</nav>
}

export function Empty({ title, children, to = '/jewellery', action = 'Explore jewellery' }: { title: string; children: ReactNode; to?: string; action?: string }) {
  return <div className="empty-state"><h2>{title}</h2><p>{children}</p><Link className="button primary" to={to}>{action}</Link></div>
}

export function Modal({ title, children, close, drawer, wide, footer }: { title: string; children: ReactNode; close: () => void; drawer?: boolean | 'start'; wide?: boolean; footer?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const onClose = useRef(close)
  onClose.current = close
  useEffect(() => {
    const node = dialog.current
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    node?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      node?.close()
      document.body.style.overflow = overflow
      if (trigger?.isConnected) trigger.focus()
    }
  }, [])
  return <motion.dialog ref={dialog} aria-label={title} className={`modal ${drawer ? 'drawer' : ''} ${drawer === 'start' ? 'drawer-start' : ''} ${wide ? 'modal-wide' : ''} ${footer ? 'modal-with-footer' : ''}`}
    initial={{ opacity: 0, x: drawer === 'start' ? -28 : drawer ? 28 : 0, y: drawer ? 0 : 12 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.2 }}
    onCancel={event => { event.preventDefault(); onClose.current() }} onClick={event => {
      if (event.target !== event.currentTarget) return
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose.current()
    }}>
    <div className="modal-inner"><header className="modal-heading"><h2>{title}</h2><button type="button" className="icon-button" aria-label="Close" onClick={close}><X size={21} /></button></header>
      {footer ? <><div className="modal-body">{children}</div><div className="modal-footer">{footer}</div></> : children}
    </div>
  </motion.dialog>
}

export function Select({ id, value, onChange, options }: { id: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return <span className="select-wrap"><select id={id} value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></span>
}

export function Quantity({ value, onChange, label = 'Quantity' }: { value: number; onChange: (n: number) => void; label?: string }) {
  return <div className="quantity" role="group" aria-label={label}>
    <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={15} /></button>
    <output aria-label={label}>{value}</output>
    <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={value >= 10} onClick={() => onChange(value + 1)}><Plus size={15} /></button>
  </div>
}

export function WishButton({ product, className = '' }: { product: Product; className?: string }) {
  const { wishlist, toggleWish } = useShop()
  const saved = wishlist.includes(product.id)
  return <button className={`icon-button wish-button ${saved ? 'is-saved' : ''} ${className}`} type="button"
    aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`} aria-pressed={saved}
    onClick={() => toggleWish(product)}><Heart size={19} fill={saved ? 'currentColor' : 'none'} strokeWidth={1.45} /></button>
}

export function ProductCard({ product, compare, editorial = false }: {
  product: Product
  compare?: { checked: boolean; toggle: () => void }
  editorial?: boolean
}) {
  const { money, price, setQuick, listing } = useShop()
  const depth = usePointerDepth<HTMLElement>()
  const outOfStock = product.availability === 'Available' && listing(product.id)?.stock === 0
  const scene = <ImageDepth interactive={false}><Photograph file={product.image} alt={product.name} /></ImageDepth>
  return <article className={`product-card depth-card${editorial ? ' product-card--editorial' : ''}`} {...depth}>
    <div className="product-image">
      <Link to={`/jewellery/${product.id}`} aria-label={product.name}>
        {editorial ? <SakuraEditorialPoster title={product.name.trim().split(/\s+/)[0]} variant="product" scene={scene} /> : scene}
      </Link>
      <WishButton product={product} className="card-wish" />
      <button type="button" className="quick-button" onClick={() => setQuick(product)}>Quick view<span className="sr-only"> {product.name}</span></button>
    </div>
    <div className="product-caption">
      <Link className="product-name" to={`/jewellery/${product.id}`}><span className="depth-card-title">{product.name}</span></Link>
      <p>{product.purity} {product.metal.toLowerCase()}{product.diamond && ` · ${product.diamond.carat} ct ${product.diamond.type.toLowerCase()} diamond`}</p>
      <span className="product-price">{money(price(product))}</span>{outOfStock && <span className="product-stock-label">Out of stock</span>}{!outOfStock && product.availability === 'Made to order' && <span className="product-stock-label product-stock-label--made">Made to order</span>}
      {compare && <label className="compare-toggle"><input type="checkbox" checked={compare.checked} onChange={compare.toggle} /> Compare <span className="sr-only">{product.name}</span></label>}
    </div>
  </article>
}
