import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { countries } from '../data'
import { shoppingLocale } from '../services'
import { useShop } from '../shop'
import { Empty, PageIntro } from '../components/Common'
import { CountryField, RegionFields } from '../components/Layout'
import { orderCurrencyTotal, orderStatuses } from '../commerceStore'
import { addressIssues, addressKeys, addressLines, normalizeAddress, type Address, type AddressKey } from '../addresses'
import { addressAutocomplete, addressFields, checkoutText } from '../checkoutCopy'

const accountLinks = [
  ['Overview', '/account'], ['My profile', '/account/profile'], ['My orders', '/account/orders'],
  ['Saved addresses', '/account/addresses'], ['Shopping preferences', '/account/preferences'], ['My wishlist', '/wishlist'],
]

export function SignIn({ create = false }: { create?: boolean }) {
  const { setProfile, notify } = useShop()
  const navigate = useNavigate()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const name = create ? String(form.get('name')).trim() : email.split('@')[0].split(/[._-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    setProfile({ name: name || 'Demo client', email }); notify(create ? 'Demo profile created' : 'Signed in to the demo'); navigate('/account')
  }
  return <><PageIntro eyebrow="Client account · Demo" title={create ? 'Create a demo account' : 'Sign in to the demo'}><p>Preview your client account using an example email address. This browser stores the demo profile.</p></PageIntro>
    <form className="account-form compact-form" onSubmit={submit}>
      {create && <div className="field"><label htmlFor="account-name">Full name</label><input id="account-name" name="name" required minLength={2} placeholder="Alex Morgan" /></div>}
      <div className="field"><label htmlFor="account-email">Email address</label><input id="account-email" name="email" type="email" required placeholder="alex@example.com" /></div>
      <button className="button primary full" type="submit">{create ? 'Create demo profile' : 'Continue to demo account'}</button>
      <Link className="text-link" to={create ? '/account/sign-in' : '/account/create'}>{create ? 'Sign in instead' : 'Create a demo account'}</Link>
    </form></>
}

function AddressBook() {
  const { addAddress, addresses, country, removeAddress, notify } = useShop()
  const [destination, setDestination] = useState(country.code)
  const [errors, setErrors] = useState<Partial<Record<AddressKey, string>>>({})
  const t = checkoutText('English')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const fields = Object.fromEntries(addressKeys.map(key => [key, String(data.get(key) ?? '')])) as Record<AddressKey, string>
    const address: Address = { ...fields, country: destination }
    const issues = addressIssues(address)
    setErrors(Object.fromEntries(issues.map(([key, message]) => [key, t(message)])))
    if (issues.length) {
      form.querySelector<HTMLElement>(`#address-${issues[0][0]}`)?.focus()
      return
    }
    addAddress(normalizeAddress(address)); form.reset(); notify('Demo address saved')
  }
  return <><h2>Saved addresses</h2><p>Use an example address to try the address book and checkout.</p>
    {addresses.length ? <div className="address-grid">{addresses.map(address => <div className="address-card" key={JSON.stringify(address)}><strong>{countries.find(item => item.code === address.country)?.label}</strong><p>{addressLines(address).map((line, index) => <span className="address-line" dir="auto" key={index}>{line}</span>)}</p><button type="button" className="text-link" onClick={() => { removeAddress(address); notify('Address removed') }}>Remove address</button></div>)}</div> : <p className="small">There are no saved addresses.</p>}
    <form onSubmit={submit} className="field-stack address-form" noValidate><h3>Add an example address</h3><CountryField id="account-address-country" value={destination} onChange={code => { setDestination(code); setErrors({}) }} />
      <div className="form-grid">{addressFields(destination).map(({ name, label, hint, numeric }) => <div className="field" key={name}>
        <label htmlFor={`address-${name}`}>{t(label)}</label>
        <input id={`address-${name}`} name={name} autoComplete={addressAutocomplete[name]} inputMode={numeric ? 'numeric' : undefined} dir="auto"
          aria-required={name !== 'address2'} aria-invalid={Boolean(errors[name])}
          aria-describedby={[hint && 'address-postal-hint', errors[name] && `address-${name}-error`].filter(Boolean).join(' ') || undefined}
          onChange={event => { if (errors[name]) setErrors({ ...errors, [event.target.name]: undefined }) }} />
        {hint && <span className="small" id="address-postal-hint">{t('postalHint')} · {hint}</span>}
        {errors[name] && <span className="field-error" id={`address-${name}-error`}>{errors[name]}</span>}
      </div>)}</div>
      <button type="submit" className="button primary">Save address</button>
    </form></>
}

function PreferencesForm() {
  const { preferences, setPreferences, notify } = useShop()
  const [draft, setDraft] = useState(preferences)
  return <><h2>Shopping preferences</h2><p>Destination and currency affect estimates across the storefront. Your language choice applies to checkout and order confirmation.</p>
    <form className="field-stack address-form" onSubmit={event => { event.preventDefault(); setPreferences(draft); notify('Shopping preferences saved') }}>
      <RegionFields prefix="account-pref" value={draft} onChange={setDraft} /><button className="button primary" type="submit">Save preferences</button>
    </form></>
}

function Profile() {
  const { profile, setProfile, notify } = useShop()
  return <><h2>My profile</h2>{profile ? <form className="field-stack address-form" onSubmit={event => {
    event.preventDefault(); const fields = new FormData(event.currentTarget)
    setProfile({ name: String(fields.get('name')).trim() || 'Demo client', email: String(fields.get('email')).trim() }); notify('Demo profile updated')
  }}><div className="field"><label htmlFor="profile-name">Name</label><input id="profile-name" name="name" required defaultValue={profile.name} /></div>
    <div className="field"><label htmlFor="profile-email">Email address</label><input id="profile-email" name="email" type="email" required defaultValue={profile.email} /></div><button className="button primary" type="submit">Save profile</button>
  </form> : <><p>Open a local demo profile to preview account settings.</p><Link className="button primary" to="/account/sign-in">Sign in to the demo</Link></>}</>
}

export function Account() {
  const { section } = useParams()
  const { profile, setProfile, orders, notify, preferences } = useShop()
  if (section && !['profile', 'orders', 'addresses', 'preferences'].includes(section)) return <div className="section-shell"><Empty title="Account page not found" to="/account" action="View account">Explore your local demo account.</Empty></div>
  return <><PageIntro eyebrow="Hiranya · Demo" title="Client account"><p>Manage your example profile, saved addresses and shopping preferences.</p></PageIntro><section className="section-shell account-grid">
    <aside className="account-sidebar"><nav aria-label="Account navigation">{accountLinks.map(([label, to]) => <NavLink key={to} to={to} end>{label}</NavLink>)}</nav>
      {profile && <button className="text-link" type="button" onClick={() => { setProfile(null); notify('Signed out of demo profile') }}>Sign out</button>}
    </aside>
    <div className="account-content">
      {!section && <><h2>{profile ? `Welcome, ${profile.name}.` : 'Welcome to the Maison'}</h2><p>{profile ? 'Browse your demo orders and manage your preferences.' : 'Explore your local demo account. Use an example email to preview a signed-in session.'}</p>
        {profile ? <Link to="/account/profile" className="button outline">Edit profile</Link> : <div className="confirmation-actions"><Link to="/account/sign-in" className="button primary">Sign in</Link><Link to="/account/create" className="button outline">Create account</Link></div>}</>}
      {section === 'profile' && <Profile />}
      {section === 'preferences' && <PreferencesForm />}
      {section === 'addresses' && <AddressBook />}
      {section === 'orders' && <><h2>My orders</h2><p>Completed checkout simulations are stored in this browser.</p>
        {orders.length ? <div className="order-list">{orders.map(order => {
          const locale = shoppingLocale(order.country, preferences.language)
          return <article key={order.id}><div><Link className="product-name" to={`/order-confirmation/${order.id}`}>{order.id}</Link><p>{new Date(order.date).toLocaleDateString(locale, { dateStyle: 'medium' })} · {order.count} {order.count === 1 ? 'piece' : 'pieces'} · {orderStatuses[order.status]}</p></div><strong>{orderCurrencyTotal(order, locale)}</strong></article>
        })}</div>
          : <><p className="small">You haven’t completed a demo checkout yet.</p><Link to="/jewellery" className="button outline">Explore jewellery</Link></>}</>}
    </div>
  </section></>
}
