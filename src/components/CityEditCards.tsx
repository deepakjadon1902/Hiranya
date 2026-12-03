import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { cityEdits, type CityEdit } from '../cityEdits'
import { DisplayHeading, ImageDepth, Photograph } from './Common'
import { usePointerDepth } from './usePointerDepth'

function CityCard({ edit, heading }: { edit: CityEdit; heading: 'h2' | 'h3' }) {
  const depth = usePointerDepth<HTMLAnchorElement>()
  const Heading = heading
  return <article className="city-card" data-city={edit.slug}>
    <Link to={edit.path} className="city-card-link depth-card" {...depth}>
      <div className="city-card-media"><ImageDepth interactive={false}><Photograph file={edit.image} mobile={edit.mobile} alt="" /></ImageDepth></div>
      <div className="city-card-copy">
        <p className="eyebrow">{edit.destination.label}</p>
        <Heading><span className="depth-card-title">{edit.title}</span></Heading>
        <p>{edit.summary}</p>
        <span className="city-card-arrow" aria-hidden="true"><ArrowUpRight size={18} strokeWidth={1.55} /></span>
      </div>
    </Link>
  </article>
}

export function CityEditCards({ heading }: { heading: 'h2' | 'h3' }) {
  return <div className="city-card-grid">{cityEdits.map(edit => <CityCard key={edit.slug} edit={edit} heading={heading} />)}</div>
}

export function CityEditsSection() {
  return <section className="city-edits-home" aria-label="City edits">
    <div className="section-shell">
      <div className="city-edits-intro">
        <DisplayHeading as="h2">The City Edits</DisplayHeading>
        <p>Three cities, each with its own light, materials and way of wearing jewellery.</p>
      </div>
      <CityEditCards heading="h3" />
    </div>
  </section>
}
