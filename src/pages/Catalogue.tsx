import { useState } from 'react'
import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { collections, matchesProductSearch, type Product } from '../data'
import { currencyAmount } from '../services'
import { useShop } from '../shop'
import { Breadcrumb, DisplayHeading, Empty, ImageDepth, Modal, PageIntro, Photograph, ProductCard, Select } from '../components/Common'
import { CollectionGrid } from './Home'

const filters = [
  ['category', 'Jewellery type', ['Necklaces', 'Rings', 'Bracelets', 'Earrings', 'Precious metal']],
  ['metal', 'Metal', ['Gold', 'Silver', 'Platinum']],
  ['purity', 'Purity', ['24K', '22K', '18K', '14K', '925', '950', '999']],
  ['diamond', 'Diamond type', ['Natural', 'Lab-grown']],
  ['carat', 'Diamond carat weight', ['Under 1 ct', '1 ct and above']],
  ['stone', 'Gemstone', ['Emerald', 'Diamond', 'Ruby', 'Sapphire', 'Pearl']],
  ['collection', 'Collection', collections.map(collection => collection.title)],
  ['stock', 'Availability', ['Available', 'Made to order', 'Out of stock']],
] as const

export function Collections() {
  return <><PageIntro eyebrow="Fine jewellery" title="The collections"><p>Explore the Maison’s studies in precious metal, light and colour.</p></PageIntro><section className="section-shell collections-page"><CollectionGrid /></section></>
}

export default function Catalogue() {
  const { collection: slug } = useParams()
  const [params, setParams] = useSearchParams()
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [limit, setLimit] = useState(8)
  const [mobileFilters, setMobileFilters] = useState(false)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const { money, price, notify, preferences, products, listing } = useShop()
  const collection = collections.find(item => item.slug === slug)
  const collectionFilter = collections.find(item => item.title === params.get('collection'))
  const edit = params.get('edit')
  const query = (params.get('q') ?? '').trim()
  const title = collection?.title ?? (edit === 'new' ? 'New arrivals' : edit === 'gemstone' ? 'Gemstone jewellery' : edit === 'men' ? 'Men’s jewellery' : query ? 'Search results' : 'Fine jewellery')
  const active = [...params.entries()].filter(([name, value]) => !['sort', 'edit'].includes(name) && value)
  const sort = params.get('sort') ?? 'featured'
  const selected = products.filter(product => compareIds.includes(product.id))
  function update(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value); else next.delete(name)
    setParams(next, { replace: true, preventScrollReset: true }); setLimit(8)
  }
  function clear() {
    setParams(edit ? { edit } : {}, { replace: true, preventScrollReset: true }); setLimit(8)
  }
  function matches(product: Product) {
    if (collection && !product.collections.includes(collection.slug)) return false
    if (edit === 'new' && !product.new || edit === 'gemstone' && !product.stone || edit === 'men' && !product.men) return false
    if (query && !matchesProductSearch(product, query)) return false
    const amount = currencyAmount(price(product), preferences.currency)
    const diamond = product.diamond
    const values: Record<string, string | boolean | undefined> = {
      category: product.category, metal: product.metal, purity: product.purity, diamond: diamond?.type,
      carat: diamond ? diamond.carat < 1 ? 'Under 1 ct' : '1 ct and above' : undefined,
      stone: diamond ? 'Diamond' : product.stone,
      collection: collectionFilter ? product.collections.includes(collectionFilter.slug) : false,
      stock: product.availability === 'Available' && listing(product.id)?.stock === 0 ? 'Out of stock' : product.availability,
    }
    return active.every(([key, value]) => {
      if (key === 'min') return amount >= Number(value)
      if (key === 'max') return amount <= Number(value)
      if (key === 'q') return true
      if (key === 'collection') return values.collection === true
      if (key === 'stone') return String(values.stone ?? '').toLowerCase().includes(value.toLowerCase())
      return !(key in values) || values[key] === value
    })
  }
  const results = products.filter(matches)
  if (sort === 'price-low') results.sort((a, b) => price(a) - price(b))
  if (sort === 'price-high') results.sort((a, b) => price(b) - price(a))
  if (sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'new') results.sort((a, b) => Number(Boolean(b.new)) - Number(Boolean(a.new)))

  function toggle(id: string) {
    if (compareIds.includes(id)) setCompareIds(current => current.filter(item => item !== id))
    else if (compareIds.length < 3) setCompareIds(current => [...current, id])
    else notify('You can compare up to three pieces')
  }
  function filterFields(prefix: string) {
    return <div className="filter-fields"><div className="field"><label htmlFor={prefix + '-query'}>Search jewellery</label><input id={prefix + '-query'} value={params.get('q') ?? ''} type="search" onChange={event => update('q', event.target.value)} placeholder="Name, metal or collection" /></div>
      {filters.map(([name, label, options]) => <div key={name} className="field"><label htmlFor={prefix + '-' + name}>{label}</label><Select id={prefix + '-' + name} value={params.get(name) ?? ''} onChange={value => update(name, value)} options={[{ value: '', label: 'All' }, ...options.map(option => ({ value: option, label: option }))]} /></div>)}
      <fieldset><legend>Price range ({preferences.currency})</legend><div className="filter-prices">{['min', 'max'].map(name => <div className="field" key={name}><label htmlFor={prefix + '-' + name}>{name === 'min' ? 'Minimum' : 'Maximum'}</label><input id={prefix + '-' + name} value={params.get(name) ?? ''} type="number" min="0" onChange={event => update(name, event.target.value)} /></div>)}</div></fieldset>
      {active.length > 0 && <button className="text-link" type="button" onClick={clear}>Clear all filters</button>}
    </div>
  }
  if (slug && !collection) return <div className="section-shell"><Empty title="Collection not found" to="/collections" action="View collections">Explore the Maison’s current collections.</Empty></div>

  return <>
    <div className="section-shell"><Breadcrumb items={collection ? [{ label: 'Collections', to: '/collections' }, { label: title }] : [{ label: title }]} /></div>
    {collection ? <div className="collection-mast"><ImageDepth className="feature-media"><Photograph file={collection.image} alt={collection.alt} priority /></ImageDepth><div className="feature-copy"><p className="eyebrow">Hiranya collections</p><DisplayHeading>{title}</DisplayHeading><p>{collection.description}</p></div></div>
      : <PageIntro eyebrow="Hiranya" title={title}><p>{query ? `Showing matches for “${query}”.` : 'Discover pieces shaped in precious metals, diamonds and coloured stones.'}</p></PageIntro>}
    <section className="section-shell catalogue">
      <aside className="catalogue-aside"><h2><SlidersHorizontal size={17} /> Filters</h2>{filterFields('desktop')}</aside>
      <div className="catalogue-main">
        <div className="catalogue-toolbar">
          <button type="button" className="button outline mobile-filter" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={15} /> Filters {active.length > 0 && `(${active.length})`}</button>
          <p aria-live="polite">{results.length} {results.length === 1 ? 'piece' : 'pieces'}</p>
          <div className="catalogue-controls"><label className="sr-only" htmlFor="catalogue-sort">Sort pieces</label><Select id="catalogue-sort" value={sort} onChange={value => update('sort', value)} options={[{ value: 'featured', label: 'Featured' }, { value: 'new', label: 'New arrivals' }, { value: 'price-low', label: 'Price, low to high' }, { value: 'price-high', label: 'Price, high to low' }, { value: 'name', label: 'Name, A–Z' }]} />
            <button type="button" className="icon-button" aria-label="Grid view" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}><LayoutGrid size={18} /></button><button type="button" className="icon-button" aria-label="List view" aria-pressed={layout === 'list'} onClick={() => setLayout('list')}><List size={20} /></button>
          </div>
        </div>
        {active.length > 0 && <div className="filter-chips">{active.map(([key, value]) => <button type="button" key={key} aria-label={`Remove ${key} filter ${value}`} onClick={() => update(key, '')}>{key === 'min' ? 'From ' : key === 'max' ? 'Up to ' : ''}{value} ×</button>)}</div>}
        {selected.length > 0 && <div className="compare-bar"><span>{selected.length} selected</span><button type="button" className="text-link" disabled={selected.length < 2} onClick={() => setCompareOpen(true)}>Compare pieces</button><button type="button" className="text-link" onClick={() => setCompareIds([])}>Clear selection</button></div>}
        {results.length ? <div className={`product-grid catalogue-grid ${layout === 'list' ? 'product-list' : ''}`}>{results.slice(0, limit).map(product => <ProductCard key={product.id} product={product} compare={{ checked: compareIds.includes(product.id), toggle: () => toggle(product.id) }} />)}</div>
          : <div className="empty-state"><h2>No pieces match</h2><p>Try a different search or clear your filters.</p><button type="button" className="button outline" onClick={clear}>Clear filters</button></div>}
        {limit < results.length && <div className="load-more"><p>Showing {limit} of {results.length} pieces</p><button className="button outline" type="button" onClick={() => setLimit(count => count + 8)}>Load more pieces</button></div>}
      </div>
    </section>
    {mobileFilters && <Modal title="Filter jewellery" drawer close={() => setMobileFilters(false)}
      footer={<button className="button primary full" type="button" onClick={() => setMobileFilters(false)}>View {results.length} {results.length === 1 ? 'piece' : 'pieces'}</button>}>
      {filterFields('mobile')}
    </Modal>}
    {compareOpen && <Modal title="Compare pieces" wide close={() => setCompareOpen(false)}><div className="compare-grid">{selected.map(product => <article key={product.id}><Photograph file={product.image} alt={product.name} /><h3><Link to={`/jewellery/${product.id}`} onClick={() => setCompareOpen(false)}>{product.name}</Link></h3><dl><div><dt>Price</dt><dd>{money(price(product))}</dd></div><div><dt>Metal</dt><dd>{product.metal} · {product.purity}</dd></div><div><dt>Net weight</dt><dd>{product.net} g</dd></div><div><dt>Stone</dt><dd>{product.diamond ? `${product.diamond.type} · ${product.diamond.carat} ct` : product.stone ?? '—'}</dd></div></dl></article>)}</div></Modal>}
  </>
}
