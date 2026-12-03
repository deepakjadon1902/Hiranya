import { Link, NavLink, useParams } from 'react-router-dom'
import { ArrowDown, Globe2 } from 'lucide-react'
import { cityEdits } from '../cityEdits'
import { CityEditCards } from '../components/CityEditCards'
import { Breadcrumb, DisplayHeading, Empty, ImageDepth, PageIntro, Photograph, ProductCard } from '../components/Common'
import { useShop } from '../shop'

export default function CityEdits() {
  const { city } = useParams()
  const { products, country, preferences, setPreferences, notify } = useShop()
  const edit = cityEdits.find(item => item.slug === city)

  if (!city) return <>
    <div className="section-shell"><Breadcrumb items={[{ label: 'City edits' }]} /></div>
    <PageIntro title="The City Edits"><p>Discover the jewellery we paired with the light and architecture of Dubai, London and New York.</p></PageIntro>
    <section className="section-shell city-edits-index" aria-label="Explore the city edits"><CityEditCards heading="h2" /></section>
  </>
  if (!edit) return <div className="section-shell"><Empty title="City edit unavailable" to="/edits" action="View the city edits">Explore the Dubai, London and New York edits.</Empty></div>

  const { destination } = edit
  const pieces = edit.featured.flatMap(id => {
    const product = products.find(item => item.id === id)
    return product ? [product] : []
  })
  const localMarket = country.code === destination.code && preferences.currency === destination.currency

  return <>
    <div className="section-shell">
      <Breadcrumb items={[{ label: 'City edits', to: '/edits' }, { label: edit.city }]} />
      <nav className="city-nav" aria-label="City edits">
        {cityEdits.map(item => <NavLink key={item.slug} to={item.path} end>{item.city}</NavLink>)}
      </nav>
    </div>
    <section className="city-feature" data-city={edit.slug}>
      <div className="section-shell city-feature-grid">
        <div className="city-feature-copy">
          <p className="eyebrow">{destination.label}</p>
          <DisplayHeading>{edit.title}</DisplayHeading>
          <p>{edit.story}</p>
          <a href="#city-selection" className="button champagne">Shop the edit <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
        <ImageDepth className="city-feature-image"><Photograph file={edit.image} mobile={edit.mobile} alt={edit.alt} priority /></ImageDepth>
      </div>
    </section>
    <section className="section-shell city-selection" id="city-selection" aria-labelledby="city-selection-heading" tabIndex={-1}>
      <div className="city-selection-head">
        <h2 id="city-selection-heading">The selection</h2>
        <div className="city-market">
          <button className="button outline" type="button" aria-disabled={localMarket} onClick={() => {
            if (localMarket) return
            setPreferences({ ...preferences, country: destination.code, currency: destination.currency })
            notify(`Shopping in ${destination.label} · ${destination.currency}`)
          }}><Globe2 size={16} aria-hidden="true" /> {localMarket ? 'Shopping in' : 'Set'} {destination.label} · {destination.currency}</button>
        </div>
      </div>
      {pieces.length > 0
        ? <div className="product-grid city-product-grid">{pieces.map(product => <ProductCard key={product.id} product={product} />)}</div>
        : <Empty title="The selection is being refreshed" to="/jewellery" action="Browse jewellery">Explore the wider collection from Hiranya.</Empty>}
      <Link className="text-link city-all-edits" to="/edits">Explore all city edits</Link>
    </section>
  </>
}
