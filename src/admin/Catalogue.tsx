import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Download, Plus, SlidersHorizontal, Upload } from 'lucide-react'
import { useCommerce } from '../commerce'
import { safeImageSource, type Listing, type ListingStatus } from '../commerceStore'
import { collections, products as initialProducts, type Category, type Metal, type Product } from '../data'
import { Modal } from '../components/Common'
import { Badge, Blank, dateTime, Panel, ScreenTitle, SearchField, Table, useAdminMoney } from './ui'
import { downloadCsv } from './analytics'

const categories: Category[] = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Precious metal']
const purityOptions = { Gold: ['24K', '22K', '18K', '14K'], Silver: ['999', '925'], Platinum: ['999', '950'] }
const images = Array.from(new Set([...initialProducts.map(item => item.image), 'solstice-velvet.webp']))
const statuses: ListingStatus[] = ['active', 'draft', 'archived']
const listingFilter = (item: Listing, query: string) => `${item.product.name} ${item.product.sku} ${item.product.metal} ${item.product.category}`.toLowerCase().includes(query.trim().toLowerCase())
const lowStock = (item: Listing) => item.product.availability === 'Available' && item.stock <= item.reorderAt
const skuBadge = (item: Listing) => item.product.availability === 'Made to order' ? <Badge>Made to order</Badge>
  : <Badge tone={item.stock === 0 ? 'critical' : lowStock(item) ? 'pending' : 'positive'}>{item.stock === 0 ? 'Out of stock' : lowStock(item) ? 'Low stock' : 'In stock'}</Badge>

function ProductEditor({ original, close }: { original: Listing | null; close: () => void }) {
  const { updateListing } = useCommerce()
  const base = original?.product
  const [metal, setMetal] = useState<Metal>(base?.metal ?? 'Gold')
  const [stoneType, setStoneType] = useState(base?.diamond?.type ?? '')
  const [image, setImage] = useState(base?.image ?? 'collection-gold.webp')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 8_000_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Choose a JPEG, PNG or WebP image under 8 MB.'); return }
    setBusy(true); setError('')
    try {
      const bitmap = await createImageBitmap(file)
      const scale = Math.min(1, 700 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const context = canvas.getContext('2d')
      try {
        if (!context) throw new Error('Image unavailable')
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        const url = canvas.toDataURL('image/webp', .78)
        if (!url.startsWith('data:image/webp;base64,') || url.length > 420000) throw new Error('Image is too large')
        setImage(url)
      } finally { bitmap.close() }
    } catch { setError('This image could not be saved. Try a smaller photo.') }
    finally { setBusy(false) }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const value = (name: string) => String(fields.get(name) ?? '').trim()
    const number = (name: string) => Number(value(name))
    const list = (name: string) => [...new Set(value(name).split(',').map(item => item.trim()).filter(Boolean))]
    const name = value('name')
    const slug = name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70)
    const id = base?.id ?? (value('slug') || slug || `jewel-${crypto.randomUUID().slice(0, 8)}`)
    const sizes = list('sizes'), colors = list('colors'), purity = value('purity')
    const collectionsSelected = collections.filter(item => fields.getAll('collection').includes(item.slug)).map(item => item.slug)
    if (!name || !value('sku') || !value('description') || !sizes.length || !colors.length || !collectionsSelected.length) {
      setError('Enter a name, SKU, description, sizes, metal colours and at least one collection.'); return
    }
    if (number('gross') < number('net')) { setError('Gross weight must be at least the net weight.'); return }
    const product: Product = {
      id, name, sku: value('sku').toUpperCase(), category: value('category') as Category, metal, purity,
      fineness: metal === 'Gold' ? Number.parseInt(purity, 10) / 24 : Number(purity) / 1000,
      net: number('net'), gross: number('gross'), making: number('making'), stoneValue: number('stoneValue'), referencePrice: number('price'),
      stone: value('stone') || undefined,
      diamond: stoneType ? {
        type: stoneType as 'Natural' | 'Lab-grown', carat: number('carat'),
        cut: value('cut'), colour: value('diamondColour'), clarity: value('clarity'), report: value('report') || 'Demo specification',
      } : undefined,
      collections: collectionsSelected, colors, sizes, image, description: value('description'),
      availability: value('availability') as Product['availability'], new: fields.has('new'), men: fields.has('men'),
    }
    const saved = updateListing({ product, stock: number('stock'), reorderAt: number('reorder'), status: value('status') as ListingStatus }, base?.id)
    if (!saved.ok) { setError(saved.error); return }
    close()
  }
  return <Modal title={base ? 'Edit product' : 'Add product'} wide close={close}>
    <form className="admin-form editor-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Product name<input name="name" defaultValue={base?.name} required maxLength={85} /></label>
        <label>SKU<input name="sku" defaultValue={base?.sku} required maxLength={32} /></label>
        <label>URL slug<input name="slug" defaultValue={base?.id} readOnly={Boolean(base)} placeholder="Created from the product name" maxLength={80} /></label>
        <label>Listing status<select name="status" defaultValue={original?.status ?? 'draft'}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>
        <label>Category<select name="category" defaultValue={base?.category}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Fulfilment<select name="availability" defaultValue={base?.availability ?? 'Available'}><option value="Available">Ready to ship</option><option>Made to order</option></select></label>
        <label>Metal<select value={metal} onChange={event => setMetal(event.target.value as Metal)}>{Object.keys(purityOptions).map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Purity<select name="purity" key={metal} defaultValue={base?.metal === metal ? base.purity : undefined}>{purityOptions[metal].map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Retail reference (USD)<input name="price" type="number" min=".01" max="10000000" step=".01" defaultValue={base?.referencePrice} required /></label>
        <label>Workmanship (USD)<input name="making" type="number" min="0" max="10000000" step=".01" defaultValue={base?.making ?? 0} required /></label>
        <label>Net weight (g)<input name="net" type="number" min=".01" max="10000" step=".01" defaultValue={base?.net} required /></label>
        <label>Gross weight (g)<input name="gross" type="number" min=".01" max="10000" step=".01" defaultValue={base?.gross} required /></label>
        <label>Stock on hand<input name="stock" type="number" min="0" max="99999" defaultValue={original?.stock ?? 0} required /></label>
        <label>Low stock threshold<input name="reorder" type="number" min="0" max="99999" defaultValue={original?.reorderAt ?? 4} required /></label>
        <label>Sizes, separated by commas<input name="sizes" defaultValue={base?.sizes.join(', ') ?? 'One size'} required maxLength={150} /></label>
        <label>Metal colours, separated by commas<input name="colors" defaultValue={base?.colors.join(', ') ?? 'Yellow gold'} required maxLength={150} /></label>
        <label>Gemstone description<input name="stone" defaultValue={base?.stone} maxLength={100} /></label>
        <label>Stone value (USD)<input name="stoneValue" type="number" min="0" max="10000000" step=".01" defaultValue={base?.stoneValue ?? 0} required /></label>
        <label>Diamond type<select value={stoneType} onChange={event => setStoneType(event.target.value as typeof stoneType)}><option value="">No diamond</option><option>Natural</option><option>Lab-grown</option></select></label>
      </div>
      {stoneType && <div className="form-grid">
        <label>Carat weight<input type="number" name="carat" min=".01" max="1000" step=".01" defaultValue={base?.diamond?.carat} required /></label>
        <label>Cut<input name="cut" defaultValue={base?.diamond?.cut} required maxLength={40} /></label>
        <label>Diamond colour<input name="diamondColour" defaultValue={base?.diamond?.colour} required maxLength={24} /></label>
        <label>Clarity<input name="clarity" defaultValue={base?.diamond?.clarity} required maxLength={24} /></label>
        <label>Report description<input name="report" defaultValue={base?.diamond?.report} maxLength={100} /></label>
      </div>}
      <label>Description<textarea name="description" rows={4} defaultValue={base?.description} maxLength={900} required /></label>
      <fieldset className="admin-checks"><legend>Collections</legend>{collections.map(collection => <label key={collection.slug}><input type="checkbox" name="collection" value={collection.slug} defaultChecked={base ? base.collections.includes(collection.slug) : collection.slug === 'everyday'} />{collection.title}</label>)}</fieldset>
      <fieldset className="admin-checks"><legend>Merchandising</legend><label><input type="checkbox" name="new" defaultChecked={base?.new} /> New arrival</label><label><input type="checkbox" name="men" defaultChecked={base?.men} /> Men’s jewellery</label></fieldset>
      <div className="admin-image-setup">
        <img src={safeImageSource(image)} alt="Product preview" />
        <div>
          <label>Library photograph<select value={images.includes(image) ? image : ''} onChange={event => { if (event.target.value) setImage(event.target.value) }}><option value="">{image.startsWith('data:') ? 'Uploaded photograph' : 'Current photograph'}</option><option value="collection-gold.webp">Gold editorial</option>{images.map(file => <option key={file} value={file}>{file.replace('.webp', '').replaceAll('-', ' ')}</option>)}</select></label>
          <label className="admin-upload"><Upload size={15} /> Upload photograph<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => void upload(event)} /></label>
        </div>
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="admin-modal-actions"><button className="admin-button outline" type="button" onClick={close}>Cancel</button><button className="admin-button solid" type="submit" disabled={busy}>{busy ? 'Preparing photo…' : 'Save product'}</button></div>
    </form>
  </Modal>
}

export function Products() {
  const { state } = useCommerce()
  const money = useAdminMoney()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [editor, setEditor] = useState<Listing | 'create' | null>(null)
  const rows = Object.values(state.catalogue).filter(item => listingFilter(item, query) && (!status || item.status === status))
  return <>
    <ScreenTitle title="Products" actions={<button className="admin-button solid" type="button" onClick={() => setEditor('create')}><Plus size={16} /> Add product</button>}>Manage fine jewellery, photographs, prices and storefront visibility.</ScreenTitle>
    <Panel title="Product catalogue" subtitle={`${rows.length} listed in this view`}>
      <div className="admin-filters"><SearchField label="Search products or SKU" value={query} onChange={setQuery} /><label className="admin-inline-field"><span className="sr-only">Listing status</span><select value={status} onChange={event => setStatus(event.target.value)}><option value="">All listings</option>{statuses.map(value => <option key={value}>{value}</option>)}</select></label></div>
      {rows.length ? <Table label="Products" columns={['Product', 'Visibility', 'Inventory', 'Retail reference', 'Action']}>{rows.map(item => <tr key={item.product.id}>
        <td><div className="admin-product"><img src={safeImageSource(item.product.image)} alt="" /><span><strong>{item.product.name}</strong><small>{item.product.sku} · {item.product.purity} {item.product.metal}</small></span></div></td>
        <td><Badge tone={item.status === 'active' ? 'positive' : 'neutral'}>{item.status}</Badge></td><td>{skuBadge(item)}<small>{item.stock} on hand</small></td><td className="admin-amount">{money(item.product.referencePrice, 2)}</td>
        <td><div className="admin-row-actions"><button type="button" className="admin-text-link" onClick={() => setEditor(item)}>Edit <span className="sr-only">{item.product.name}</span></button>{item.status === 'active' && <Link className="admin-text-link" to={`/jewellery/${item.product.id}`}>View <span className="sr-only">{item.product.name}</span></Link>}</div></td>
      </tr>)}</Table> : <Blank>No products match your filters.</Blank>}
    </Panel>
    {editor && <ProductEditor key={editor === 'create' ? 'create' : editor.product.id} original={editor === 'create' ? null : editor} close={() => setEditor(null)} />}
  </>
}

export function Inventory() {
  const { state, moveStock } = useCommerce()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [target, setTarget] = useState<Listing | null>(null)
  const [error, setError] = useState('')
  const listings = Object.values(state.catalogue)
  const rows = listings.filter(item => listingFilter(item, query) && (filter === 'all' || (filter === 'low' ? lowStock(item) : item.stock === 0 && item.product.availability === 'Available')))
  function adjust(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!target) return
    const fields = new FormData(event.currentTarget)
    const result = moveStock(target.product.id, Number(fields.get('quantity')), String(fields.get('reason')))
    if (!result.ok) { setError(result.error); return }
    setTarget(null); setError('')
  }
  return <>
    <ScreenTitle title="Inventory" actions={<button className="admin-button outline" type="button" onClick={() => downloadCsv('hiranya-inventory.csv', ['SKU', 'Product', 'Status', 'On hand', 'Reorder point'], rows.map(item => [item.product.sku, item.product.name, item.status, item.stock, item.reorderAt]))}><Download size={16} /> Export inventory</button>}>Review stock on hand and record adjustments. Made-to-order pieces are managed separately.</ScreenTitle>
    <div className="admin-mini-metrics"><div><span>Units on hand</span><strong>{listings.reduce((total, item) => total + item.stock, 0)}</strong></div><div><span>Low stock listings</span><strong>{listings.filter(lowStock).length}</strong></div><div><span>Made to order</span><strong>{listings.filter(item => item.product.availability === 'Made to order').length}</strong></div></div>
    <Panel title="Stock by product">
      <div className="admin-filters"><SearchField label="Search inventory" value={query} onChange={setQuery} /><label className="admin-inline-field"><span className="sr-only">Stock filter</span><select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All inventory</option><option value="low">Low stock</option><option value="out">Out of stock</option></select></label></div>
      {rows.length ? <Table label="Inventory" columns={['Product', 'SKU', 'On hand', 'Reorder point', 'Status', 'Adjustment']}>{rows.map(item => <tr key={item.product.id}><td>{item.product.name}<small>{item.status}</small></td><td>{item.product.sku}</td><td>{item.stock}</td><td>{item.reorderAt}</td><td>{skuBadge(item)}</td><td><button className="admin-text-link" type="button" onClick={() => { setError(''); setTarget(item) }}><SlidersHorizontal size={14} aria-hidden="true" /> Adjust <span className="sr-only">{item.product.name}</span></button></td></tr>)}</Table> : <Blank>No inventory matches this view.</Blank>}
    </Panel>
    <Panel title="Recent stock movements" subtitle="Checkout deductions, cancellations, returned stock and catalogue edits">
      {state.stockChanges.length ? <Table label="Stock movements" columns={['Product', 'Time (IST)', 'Change', 'Reason']}>{state.stockChanges.slice(0, 20).map((movement, index) => <tr key={`${movement.id}-${movement.date}-${index}`}><td>{movement.name}</td><td>{dateTime.format(new Date(movement.date))}</td><td>{movement.delta > 0 ? '+' : ''}{movement.delta}</td><td>{movement.reason}</td></tr>)}</Table> : <Blank>New stock movements will appear here.</Blank>}
    </Panel>
    {target && <Modal title="Adjust inventory" close={() => setTarget(null)}><form className="admin-form" onSubmit={adjust}>
      <p>{target.product.name} · {state.catalogue[target.product.id]?.stock ?? 0} units on hand</p>
      <label>Quantity change<input required name="quantity" type="number" step="1" placeholder="Use + for received stock or − for removed stock" /></label>
      <label>Reason<input required name="reason" maxLength={120} placeholder="Stock count correction" /></label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="admin-modal-actions"><button className="admin-button solid">Save adjustment</button></div>
    </form></Modal>}
  </>
}
