import { useState, type FormEvent } from 'react'
import { CalendarDays, Check, Instagram, Mail } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Breadcrumb, DisplayHeading, Empty, ImageDepth, PageIntro, Photograph, Reveal } from '../components/Common'
import { useShop } from '../shop'
import { useCommerce } from '../commerce'
import { brand } from '../brand'

const maisonChapters = [
  { title: 'Our philosophy', text: 'The most enduring pieces have a clear idea behind them. We look for the line that gives a collar its shape, the setting that lets a stone catch the light, and the weight that makes a ring feel like yours.' },
  { title: 'The art of craftsmanship', text: 'A piece starts with a sketch and changes at the bench. Small decisions about how a clasp sits, how a setting is polished or how a bracelet moves can determine whether it feels right in the hand.' },
  { title: 'Our materials', text: 'Fine gold brings warmth, sterling silver a cooler lustre, and platinum the balance of density and strength. Each product records its metal, fineness and net weight alongside any stone specifications.' },
  { title: 'Our design process', text: 'The atelier concept begins with proportion studies and a sample fit. It considers movement, comfort and the orientation of the stone before deciding which details to refine or simplify.' },
  { title: 'Our commitment', text: 'Hiranya is a fictional house built around clear material specifications and itemised prices. A production store would document material origins and supplier reviews before publishing any sourcing or certification claims.' },
  { title: 'The people behind the craft', text: 'The Maison imagines designers, setters, polishers and client advisers working together. Their perspectives meet at the bench, where the fit, finish and story of each piece come together.' },
]

export function Maison() {
  return <>
    <section className="maison-hero"><div className="feature-copy"><p className="eyebrow">{brand.fullName}</p><DisplayHeading>Our Story</DisplayHeading><p><strong lang="sa">{brand.sanskrit}</strong> (Hiraṇya) is Sanskrit for gold. The word has a Vedic association through Hiraṇyagarbha, the golden embryo of Rigveda 10.121. At Hiranya, the name refers to the metal that inspires the collection.</p></div><ImageDepth className="feature-media"><Photograph file="maison.webp" mobile="maison-small.webp" alt="Sunlit carved stone arches in Hiranya’s imagined atelier" priority /></ImageDepth></section>
    <section className="section-shell maison-chapters">{maisonChapters.map((chapter, index) => <Reveal className="maison-chapter" key={chapter.title}><div><h2>{chapter.title}</h2><p>{chapter.text}</p>{index === 3 && <Link to="/bespoke" className="text-link">Explore bespoke design</Link>}</div>{index === 1 && <Photograph file="atelier-velvet.webp" mobile="atelier-velvet-small.webp" alt="A jeweller assessing a gold ring against a design sketch" />}{index === 2 && <Photograph file="collection-signature.webp" alt="A cushion-cut emerald ring in yellow gold" />}</Reveal>)}</section>
  </>
}

const supportTopics = {
  faq: { title: 'Frequently asked questions', intro: 'Answers about browsing, sizing, materials and the demonstration.', entries: [
    ['Are the metal prices current?', 'Market references and exchange rates are simulated. The timestamp shows when the provider generated the demonstration snapshot.'],
    ['How do I choose a size?', 'Use the available sizes on each piece. For a ring, use the inside circumference in millimetres to choose the closest EU size. A jeweller can help with an accurate fit.'],
    ['What are natural and lab-grown diamonds?', 'Natural diamonds form over geological time. Lab-grown diamonds are made in a controlled environment. Product specifications list the origin alongside carat, cut, colour and clarity.'],
    ['Can I buy a piece in the demonstration?', 'Checkout shows an example transaction, including international delivery and payment previews. A completed simulation records an order reference in this browser.'],
  ] },
  'jewellery-care': { title: 'Jewellery care', intro: 'Small habits help preserve the finish and settings of a piece.', entries: [
    ['Store pieces separately', 'Keep each piece in a soft pouch or lined compartment. Close necklace clasps before storage to prevent tangling.'],
    ['Clean with care', 'Use a soft, dry cloth for routine cleaning. A jeweller can advise on suitable cleaning for the setting or stone, especially for emeralds and other delicate materials.'],
    ['Check settings', 'Ask a jeweller to inspect prongs and clasps if a stone begins to move or a closure feels loose. Remove jewellery around chemicals and before strenuous activity.'],
  ] },
  shipping: { title: 'Shipping and delivery', intro: 'See how destination, availability and delivery method affect the demo estimate.', entries: [
    ['Delivery windows', 'Product pages show an illustrative standard delivery window for the destination in your preferences. Priority delivery is available as a separate checkout preview.'],
    ['Made to order', 'Pieces made to order include an illustrative atelier lead time of two to three weeks before dispatch.'],
    ['Insured delivery concept', 'The production service would arrange insured, tracked shipping and destination-specific handling for fine jewellery.'],
  ] },
  returns: { title: 'Returns and exchanges', intro: 'Preview the information a client would use to arrange a return.', entries: [
    ['Standard pieces', 'A production returns workflow would verify the item, delivery date and destination before confirming eligibility and issuing return instructions.'],
    ['Bespoke and altered pieces', 'The consultation would confirm any special terms for sizing, engraving and bespoke work before a commission proceeds.'],
    ['Refund review', 'In a production store, returns would be inspected before a refund is confirmed through the original payment method. Demo checkout does not collect payment.'],
  ] },
  international: { title: 'International shopping', intro: 'Choose a destination and display currency for your visit.', entries: [
    ['Destination and currency', 'Changing destination sets its default currency. You can choose a different display currency and save a preferred language in the selector.'],
    ['Import duties and taxes', 'Product and checkout estimates show demo duties and taxes separately. A future tax service would determine applicable amounts by item and destination.'],
    ['Currency conversion', 'The demonstration converts underlying USD amounts using fixed illustrative exchange rates. The order preview records the chosen display currency.'],
  ] },
  authenticity: { title: 'Authenticity and materials', intro: 'Understand the information that would accompany a piece.', entries: [
    ['Metal purity and fineness', 'Karat measures gold purity in parts out of 24. A fineness mark such as 925 describes parts per thousand.'],
    ['Diamond and gemstone details', 'Diamond records show origin, carat weight, cut, colour and clarity. Gemstone records describe the visible stone and its setting.'],
    ['Illustrative documents', 'The fictional product records show where a production store would present an authenticity document or grading report.'],
  ] },
} as const

const legal = {
  terms: { title: 'Terms and Conditions', entries: [
    ['Demonstration use', 'Hiranya Fine Jewels is a fictional storefront. Product entries, catalogue prices, service options and confirmations are provided to illustrate a possible retail experience.'],
    ['Order and consultation previews', 'Checkout generates an example order reference. Consultation forms create a local preview. A production agreement would specify availability, payment, delivery and aftercare.'],
  ] },
  privacy: { title: 'Privacy Policy', entries: [
    ['Information in this browser', 'The demo stores shopping preferences, bag items, wishlists, profile details, saved addresses and demo orders in local browser storage. Checkout records the example name, email and destination for the admin demonstration. Use fictional details when trying forms.'],
    ['Client requests and activity', 'Example enquiries, consultation details and newsletter subscriptions appear in the browser-local admin. Checkout street address and phone remain in the form unless you separately save an address. Consultation images stay in the current form. The reports count browser sessions and product, bag and checkout activity.'],
    ['Managing local information', 'Use storefront controls to remove saved addresses and items. Clearing this site’s browser data erases locally stored demo information.'],
  ] },
  cookies: { title: 'Cookie Policy', entries: [
    ['Browser storage', 'The storefront uses local browser storage to remember your preferences and shopping activity. It includes no storefront analytics or advertising cookies.'],
    ['Your controls', 'Use your browser settings to remove stored data for this site. The demonstration starts again with its default destination.'],
  ] },
  shipping: { title: 'Shipping Policy', entries: [
    ['Example service levels', 'Checkout illustrates standard and priority delivery. Standard lead times vary by destination, and made-to-order pieces show an additional atelier lead time.'],
    ['Production fulfilment', 'A production policy would define available routes, delivery terms, insurance cover, address changes and the process for delayed or undelivered orders.'],
  ] },
  returns: { title: 'Returns and Refunds', entries: [
    ['Example review', 'The demonstration presents information about a possible returns process. No goods are dispatched and no payment is collected through checkout.'],
    ['Production terms', 'An approved production policy would specify eligibility, local rights, refund timing and terms for personalised or bespoke pieces.'],
  ] },
  duties: { title: 'International Duties and Taxes', entries: [
    ['Illustrative estimates', 'The demo applies a configured rate to the piece price for estimated duties, then calculates estimated tax on the piece price plus duties. Rates are examples for testing the interface.'],
    ['Production calculation', 'A production store would calculate amounts from relevant product classifications, destination, fulfilment terms and applicable rules.'],
  ] },
  pricing: { title: 'Pricing and Market Information', entries: [
    ['Precious metal reference rates', 'Gold, silver and platinum references and historical series are generated by the demonstration provider. Refresh timestamps refer to the example data.'],
    ['Indicative pricing', 'Product estimates distinguish the metal reference, fineness, metal weight, stone value and workmanship. Local retail references, jewellery prices and checkout estimates serve different purposes.'],
    ['Currency display', 'Conversions use a fixed mock exchange table. A production store would obtain validated exchange rates and confirm the applicable transaction currency and amount.'],
  ] },
} as const

const supportNav = [
  ['Client care', '/support'], ['Contact', '/support/contact'], ['FAQs', '/support/faq'], ['Jewellery care', '/support/jewellery-care'],
  ['Shipping', '/support/shipping'], ['Returns', '/support/returns'], ['International shopping', '/support/international'], ['Book a consultation', '/support/consultation'],
]
const supportCards = [
  ['Contact client care', 'Preview a message to the Maison.', '/support/contact'],
  ['Jewellery care', 'How to store, clean and protect a piece.', '/support/jewellery-care'],
  ['Shipping and delivery', 'See the available delivery previews.', '/support/shipping'],
  ['Returns and exchanges', 'Explore the illustrative returns process.', '/support/returns'],
  ['International shopping', 'Set your destination and display currency.', '/support/international'],
  ['Book a consultation', 'Choose an example appointment with the Maison.', '/support/consultation'],
]

function Contact({ booking = false }: { booking?: boolean }) {
  const [outcome, setOutcome] = useState('')
  const [error, setError] = useState('')
  const { recordRequest } = useCommerce()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const description = booking ? `Preferred consultation on ${form.get('date')} at ${form.get('time')} UTC.` : String(form.get('message') ?? '')
    const saved = recordRequest({ kind: booking ? 'Appointment' : 'Contact', name: String(form.get('name') ?? ''), contact: String(form.get('email') ?? ''), summary: description })
    if (!saved.ok) { setError(saved.error); return }
    setError('')
    setOutcome(booking ? `Demo appointment preview recorded. Your reference is ${saved.value.id}.` : `Demo enquiry recorded. Your reference is ${saved.value.id}.`)
  }
  if (outcome) return <div className="message-result"><Check size={24} /><p role="status">{outcome}</p><button className="text-link" type="button" onClick={() => setOutcome('')}>Start a new {booking ? 'booking' : 'message'}</button></div>
  return <form onSubmit={submit} className="compact-form support-form">
    <div className="field"><label htmlFor="support-name">Name</label><input required id="support-name" name="name" placeholder="Alex Morgan" /></div>
    <div className="field"><label htmlFor="support-email">Example email address</label><input required id="support-email" name="email" type="email" placeholder="alex@example.com" /></div>
    {booking ? <div className="form-grid"><div className="field"><label htmlFor="support-date">Preferred date</label><input id="support-date" name="date" type="date" required min={new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)} /></div><div className="field"><label htmlFor="support-time">Preferred time (UTC)</label><select id="support-time" name="time" required>{['09:00', '10:30', '13:00', '15:30'].map(time => <option key={time}>{time}</option>)}</select></div></div>
      : <div className="field"><label htmlFor="support-message">Message</label><textarea required rows={5} maxLength={1600} id="support-message" name="message" /></div>}
    {error && <p className="field-error" role="alert">{error}</p>}
    <button className="button primary" type="submit">{booking ? 'Preview booking' : 'Preview message'}</button>
  </form>
}

export function Support() {
  const { topic } = useParams()
  const { setPanel } = useShop()
  const content = topic && Object.hasOwn(supportTopics, topic) ? supportTopics[topic as keyof typeof supportTopics] : null
  const title = content?.title ?? (topic === 'contact' ? 'Contact the Maison' : topic === 'consultation' ? 'Book a consultation' : topic === 'social' ? 'Social directory' : 'Client care')
  if (topic && !content && !['contact', 'consultation', 'social'].includes(topic)) return <div className="section-shell"><Empty title="Support page not found" to="/support" action="Explore client care">Choose a client care topic.</Empty></div>
  return <><div className="section-shell"><Breadcrumb items={topic ? [{ label: 'Client care', to: '/support' }, { label: title }] : [{ label: title }]} /></div>
    <PageIntro eyebrow={brand.name} title={title}><p>{content?.intro ?? (topic ? 'Explore Hiranya’s client services in this demonstration.' : 'Find information about your piece, international shopping and client services.')}</p></PageIntro>
    <section className="section-shell account-grid support-page">
      <aside className="account-sidebar"><nav aria-label="Client care topics">{supportNav.map(([label, to]) => <Link key={to} to={to} aria-current={to === (topic ? `/support/${topic}` : '/support') ? 'page' : undefined}>{label}</Link>)}</nav></aside>
      <div className="account-content">
        {!topic && <div className="support-cards">{supportCards.map(([label, copy, to]) => <article key={to}><h2><Link to={to}>{label}</Link></h2><p>{copy}</p><Link className="text-link" to={to}>Explore <span className="sr-only">{label}</span></Link></article>)}</div>}
        {content && <div className="editorial-details">{content.entries.map(([question, answer]) => <details key={question} open={topic !== 'faq'}><summary>{question}</summary><p>{answer}</p></details>)}
          {topic === 'international' && <button className="button outline" onClick={() => setPanel('region')} type="button">Set shopping preferences</button>}
          {topic === 'shipping' && <Link className="text-link" to="/support/returns">View returns and exchanges</Link>}
        </div>}
        {topic === 'contact' && <><div className="support-heading"><Mail size={22} /><h2>Send a demo enquiry</h2></div><Contact key={topic} /></>}
        {topic === 'consultation' && <><div className="support-heading"><CalendarDays size={22} /><h2>Choose a consultation time</h2></div><Contact key={topic} booking /><Link to="/bespoke" className="text-link">Prepare a bespoke design brief</Link></>}
        {topic === 'social' && <div className="social-directory"><h2>From the Maison’s studio</h2><p>Instagram and Pinterest appear as sample channels for the fictional house.</p><div><Instagram size={21} /><span>Instagram · Campaign and atelier photography</span></div><div><span className="pinterest-mark">P</span><span>Pinterest · Jewellery design and inspiration</span></div><Link className="text-link" to="/collections">Browse the editorial collections</Link></div>}
      </div>
    </section></>
}

export function Legal() {
  const { policy } = useParams()
  const content = policy && Object.hasOwn(legal, policy) ? legal[policy as keyof typeof legal] : null
  if (policy && !content) return <div className="section-shell"><Empty title="Policy not found" to="/legal" action="View legal information">Choose the information you’re looking for.</Empty></div>
  return <><PageIntro eyebrow="Demo legal information" title={content?.title ?? 'Legal information'}><p>Illustrative copy for the Hiranya demonstration. Production policies require qualified review for each operating country.</p></PageIntro>
    <section className="section-shell account-grid support-page"><aside className="account-sidebar"><nav aria-label="Legal topics">{Object.entries(legal).map(([slug, item]) => <Link key={slug} to={`/legal/${slug}`} aria-current={policy === slug ? 'page' : undefined}>{item.title}</Link>)}</nav></aside>
      <div className="account-content legal-content">{content ? content.entries.map(([label, copy]) => <section key={label}><h2>{label}</h2><p>{copy}</p></section>)
        : <div className="support-cards">{Object.entries(legal).map(([slug, item]) => <article key={slug}><h2><Link to={`/legal/${slug}`}>{item.title}</Link></h2></article>)}</div>}</div>
    </section></>
}
