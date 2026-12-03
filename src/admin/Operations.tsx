import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Download, Plus } from 'lucide-react'
import { useCommerce } from '../commerce'
import { orderCurrencyTotal, orderStatuses, orderTransitions, type ClientRequest, type OrderStatus, type Promotion } from '../commerceStore'
import { countries, currencies, type Currency } from '../data'
import { Modal } from '../components/Common'
import { customers, downloadCsv } from './analytics'
import { Badge, Blank, countryName, dateOnly, dateTime, exportOrders, OrderTable, Panel, ScreenTitle, SearchField, Status, Table, useAdminMoney } from './ui'

export function Orders() {
  const { state } = useCommerce()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const status = params.get('status') ?? ''
  const rows = state.orders.filter(order => (!status || order.status === status) && (!source || order.source === source)
    && (!destination || order.country === destination)
    && `${order.id} ${order.customer?.name ?? ''} ${order.customer?.email ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))
  return <>
    <ScreenTitle title="Orders" actions={<button className="admin-button outline" type="button" onClick={() => exportOrders(rows)}><Download size={16} /> Export orders</button>}>Review demo checkouts, fulfilment, cancellations and returns.</ScreenTitle>
    <Panel title="Order register" subtitle={`${rows.length} orders in this view`}>
      <div className="admin-filters"><SearchField label="Search order, name or email" value={query} onChange={setQuery} />
        <label className="admin-inline-field"><span className="sr-only">Order status</span><select value={status} onChange={event => setParams(event.target.value ? { status: event.target.value } : {})}><option value="">All statuses</option>{Object.entries(orderStatuses).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
        <label className="admin-inline-field"><span className="sr-only">Order source</span><select value={source} onChange={event => setSource(event.target.value)}><option value="">All sources</option><option value="sample">Sample data</option><option value="browser">Browser only</option></select></label>
        <div className="admin-inline-field"><select aria-label="Destination" value={destination} onChange={event => setDestination(event.target.value)}><option value="">All destinations</option>{countries.map(country => <option key={country.code} value={country.code}>{country.label}</option>)}</select></div>
      </div>
      <OrderTable orders={rows} />
    </Panel>
  </>
}

const orderAction: Record<OrderStatus, string> = {
  new: 'New', processing: 'Start processing', shipped: 'Mark shipped', delivered: 'Mark delivered', cancelled: 'Cancel order', refunded: 'Refund and restock',
}

export function OrderDetail() {
  const { id } = useParams()
  const { state, updateOrder } = useCommerce()
  const money = useAdminMoney()
  const [target, setTarget] = useState<OrderStatus | null>(null)
  const [error, setError] = useState('')
  const order = state.orders.find(item => item.id === id)
  if (!order) return <><ScreenTitle title="Order unavailable" /><Link className="admin-button outline" to="/admin/orders">Back to orders</Link></>
  const selected = order
  const actions = orderTransitions[order.status]
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!target) return
    const data = new FormData(event.currentTarget)
    const result = updateOrder(selected.id, target, String(data.get('tracking') ?? ''), String(data.get('note') ?? ''))
    if (!result.ok) { setError(result.error); return }
    setTarget(null)
  }
  return <>
    <Link className="admin-text-link admin-back" to="/admin/orders">All orders</Link>
    <ScreenTitle title={order.id} actions={<Status status={order.status} />}>{dateTime.format(new Date(order.date))} IST · {order.source === 'sample' ? 'Sample data' : 'Browser order'}</ScreenTitle>
    <div className="admin-columns admin-order-columns">
      <div className="admin-stack">
        <Panel title="Items">
          {order.items.length ? <Table label="Order items" columns={['Product', 'Quantity', 'Unit price', 'Total']}>{order.items.map((item, index) => <tr key={`${item.id}-${index}`}><td>{item.name}<small>{item.sku} · {item.size} · {item.color}</small></td><td>{item.quantity}</td><td>{money(item.unitPrice, 2)}</td><td className="admin-amount">{money(item.unitPrice * item.quantity, 2)}</td></tr>)}</Table>
            : <Blank>This legacy demo order records the total and quantity.</Blank>}
        </Panel>
        <Panel title="Timeline"><ol className="admin-timeline">{order.history.map((event, index) => <li key={`${event.date}-${index}`}><strong>{orderStatuses[event.status]}</strong><small>{dateTime.format(new Date(event.date))} IST</small>{event.note && <p>{event.note}</p>}</li>)}</ol></Panel>
      </div>
      <div className="admin-stack">
        <Panel title="Client and fulfilment"><dl className="admin-totals">
          <div><dt>Customer</dt><dd>{order.customer?.name ?? 'Guest'}{order.customer && <small>{order.customer.email}</small>}</dd></div>
          <div><dt>Destination</dt><dd>{countryName(order.country)}</dd></div>
          <div><dt>Delivery</dt><dd>{order.delivery}</dd></div>
          <div><dt>Demo tracking</dt><dd>{order.tracking || 'Pending'}</dd></div>
          <div><dt>Demo payment</dt><dd>{order.status === 'refunded' ? 'Refunded' : order.status === 'cancelled' ? 'Voided' : 'Recorded'}</dd></div>
        </dl>{actions.length > 0 && <div className="admin-panel-actions">{actions.map(status => <button className={`admin-button ${status === 'cancelled' || status === 'refunded' ? 'outline' : 'solid'}`} type="button" key={status} onClick={() => { setError(''); setTarget(status) }}>{orderAction[status]}</button>)}</div>}</Panel>
        <Panel title="Order totals"><dl className="admin-totals">
          <div><dt>Merchandise</dt><dd>{money(order.subtotal, 2)}</dd></div>
          <div><dt>Discount {order.promotion && <small>{order.promotion}</small>}</dt><dd>{money(order.discount, 2)}</dd></div>
          <div><dt>Delivery</dt><dd>{money(order.shipping, 2)}</dd></div>
          <div><dt>Duties and taxes</dt><dd>{money(order.duties + order.tax, 2)}</dd></div>
          <div className="admin-totals-emphasis"><dt>Order total</dt><dd>{money(order.total, 2)}</dd></div>
          {order.currencyQuote && <div><dt>Recorded checkout total</dt><dd>{orderCurrencyTotal(order)}</dd></div>}
        </dl></Panel>
      </div>
    </div>
    {target && <Modal title={orderAction[target]} close={() => setTarget(null)}><form className="admin-form" onSubmit={apply}>
      {(target === 'cancelled' || target === 'refunded') && <p>This records the change in the demo and returns previously deducted units to inventory.</p>}
      {target === 'shipped' && <label>Demo tracking reference<input name="tracking" required maxLength={60} placeholder="HJ-PARCEL-001" /></label>}
      <label>Internal note<textarea name="note" rows={3} maxLength={300} /></label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="admin-modal-actions"><button className="admin-button outline" type="button" onClick={() => setTarget(null)}>Back</button><button className="admin-button solid" type="submit">Confirm {orderStatuses[target].toLowerCase()}</button></div>
    </form></Modal>}
  </>
}

export function Customers() {
  const { state } = useCommerce()
  const money = useAdminMoney()
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState('')
  const list = customers(state.orders)
  const selected = list.find(person => person.email === selection)
  const rows = list.filter(person => `${person.name} ${person.email} ${countryName(person.country)}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <ScreenTitle title="Customers">Review sample clients and example customer details from demo checkout.</ScreenTitle>
    <Panel title="Client directory" subtitle={`${rows.length} customer records`}>
      <div className="admin-filters"><SearchField label="Search name, email or country" value={query} onChange={setQuery} /></div>
      {rows.length ? <Table label="Customers" columns={['Client', 'Destination', 'Orders', 'Active order value', 'Last order']}>{rows.map(person => <tr key={person.email}>
        <td><button className="admin-text-link" type="button" onClick={() => setSelection(person.email)}>{person.name}</button><small>{person.email}</small></td><td>{countryName(person.country)}</td><td>{person.orders.length}</td><td>{money(person.spent, 2)}</td><td>{dateOnly.format(new Date(person.latest))}</td>
      </tr>)}</Table> : <Blank>No customers match your search.</Blank>}
    </Panel>
    {selected && <Modal title={selected.name} wide close={() => setSelection('')}><div className="admin-client-detail"><p>{selected.email} · {countryName(selected.country)}</p><OrderTable orders={selected.orders} /></div></Modal>}
  </>
}

export function Discounts() {
  const { state, updatePromotion } = useCommerce()
  const [editing, setEditing] = useState<Promotion | 'create' | null>(null)
  const [error, setError] = useState('')
  const promotion = editing && editing !== 'create' ? editing : null
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const saved = updatePromotion({
      code: String(data.get('code')).trim().toUpperCase(), percent: Number(data.get('percent')),
      minimum: Number(data.get('minimum')), limit: Number(data.get('limit')), uses: promotion?.uses ?? 0,
      expires: String(data.get('expires') ?? ''), active: data.has('active'),
    }, Boolean(promotion))
    if (!saved.ok) { setError(saved.error); return }
    setEditing(null)
  }
  return <>
    <ScreenTitle title="Discounts" actions={<button className="admin-button solid" type="button" onClick={() => { setError(''); setEditing('create') }}><Plus size={16} /> Create discount</button>}>Create percentage offers that can be applied at demo checkout.</ScreenTitle>
    <Panel title="Offer codes" subtitle="Redemptions update when a demo checkout is recorded.">
      {state.promotions.length ? <Table label="Discounts" columns={['Code', 'Discount', 'Minimum (USD)', 'Redemptions', 'Ends (UTC)', 'Status', 'Action']}>{state.promotions.map(item => {
        const expired = Boolean(item.expires) && Date.now() >= Date.parse(item.expires + 'T00:00:00Z') + 86_400_000
        const status = expired ? 'Expired' : !item.active ? 'Paused' : item.limit && item.uses >= item.limit ? 'Limit reached' : 'Active'
        return <tr key={item.code}><td><strong>{item.code}</strong></td><td>{item.percent}%</td><td>{item.minimum.toFixed(2)}</td><td>{item.uses}{item.limit ? ` / ${item.limit}` : ''}</td><td>{item.expires || 'Open-ended'}</td><td><Badge tone={status === 'Active' ? 'positive' : 'neutral'}>{status}</Badge></td><td><button className="admin-text-link" type="button" onClick={() => { setError(''); setEditing(item) }}>Edit <span className="sr-only">{item.code}</span></button></td></tr>
      })}</Table> : <Blank>No offer codes have been created.</Blank>}
    </Panel>
    {editing && <Modal title={promotion ? 'Edit discount' : 'Create discount'} close={() => setEditing(null)}><form className="admin-form" onSubmit={submit}>
      <label>Offer code<input name="code" defaultValue={promotion?.code} readOnly={Boolean(promotion)} placeholder="HIRANYA10" minLength={3} maxLength={24} required /></label>
      <div className="form-grid"><label>Percentage off<input name="percent" type="number" min="1" max="90" step="1" defaultValue={promotion?.percent ?? 10} required /></label>
        <label>Minimum order (USD)<input name="minimum" type="number" step=".01" min="0" defaultValue={promotion?.minimum ?? 0} required /></label>
        <label>Redemption limit<input name="limit" type="number" min="0" defaultValue={promotion?.limit ?? 0} required /><small>Use 0 for unlimited.</small></label>
        <label>Last valid date (UTC)<input name="expires" type="date" defaultValue={promotion?.expires} /></label>
      </div>
      <label className="admin-check"><input name="active" type="checkbox" defaultChecked={promotion?.active ?? true} /> Active at checkout</label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="admin-modal-actions"><button className="admin-button solid" type="submit">Save discount</button></div>
    </form></Modal>}
  </>
}

export function Requests() {
  const { state, updateRequest } = useCommerce()
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState('')
  const [error, setError] = useState('')
  const types: ClientRequest['kind'][] = ['Bespoke', 'Contact', 'Appointment', 'Newsletter']
  const rows = state.requests.filter(item => (!kind || kind === item.kind) && (!status || status === item.status))
  const request = state.requests.find(item => item.id === selected)
  return <>
    <ScreenTitle title="Client requests" actions={<button className="admin-button outline" type="button" onClick={() => downloadCsv('hiranya-requests.csv', ['Reference', 'Type', 'Status', 'Date', 'Summary'], rows.map(row => [row.id, row.kind, row.status, row.date, row.summary]))}><Download size={16} /> Export requests</button>}>Review example enquiries, private design briefs and newsletter submissions.</ScreenTitle>
    <Panel title="Requests">
      <div className="admin-filters">
        <label className="admin-inline-field"><span className="sr-only">Request type</span><select value={kind} onChange={event => setKind(event.target.value)}><option value="">All types</option>{types.map(type => <option key={type}>{type}</option>)}</select></label>
        <label className="admin-inline-field"><span className="sr-only">Request status</span><select value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option><option value="open">Open</option><option value="closed">Closed</option></select></label>
      </div>
      {rows.length ? <Table label="Client requests" columns={['Reference', 'Type', 'Client', 'Received', 'Status']}>{rows.map(row => <tr key={row.id}><td><button className="admin-text-link" type="button" onClick={() => { setSelected(row.id); setError('') }}>{row.id}</button></td><td>{row.kind}</td><td>{row.name || row.contact}</td><td>{dateOnly.format(new Date(row.date))}</td><td><Badge tone={row.status === 'open' ? 'pending' : 'positive'}>{row.status}</Badge></td></tr>)}</Table> : <Blank>No client requests match this view.</Blank>}
    </Panel>
    {request && <Modal title={request.kind + ' request'} close={() => setSelected('')}><div className="admin-form"><p>{request.name} · {request.contact}</p><p>{request.summary}</p><Badge>{request.status}</Badge>{error && <p className="field-error" role="alert">{error}</p>}<div className="admin-modal-actions"><button type="button" className="admin-button solid" onClick={() => {
      const saved = updateRequest(request.id, request.status === 'open' ? 'closed' : 'open')
      if (saved.ok) setSelected(''); else setError(saved.error)
    }}>{request.status === 'open' ? 'Close request' : 'Reopen request'}</button></div></div></Modal>}
  </>
}

export function Settings() {
  const { state, updateSettings } = useCommerce()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const update = updateSettings({
      orderPrefix: String(fields.get('prefix')).trim().toUpperCase(),
      freeShippingFrom: Number(fields.get('shipping')),
      currency: String(fields.get('currency')) as Currency,
    })
    setError(update.ok ? '' : update.error)
    setMessage(update.ok ? 'Settings saved.' : '')
  }
  return <>
    <ScreenTitle title="Store settings">Adjust how the demo handles fulfilment and reporting.</ScreenTitle>
    <Panel title="Operating preferences"><form className="admin-form admin-settings" onSubmit={submit}>
      <label>Order reference prefix<input name="prefix" defaultValue={state.settings.orderPrefix} minLength={2} maxLength={5} required /><small>Applies to new checkout confirmations.</small></label>
      <label>Free standard shipping from (USD)<input name="shipping" type="number" min="0" step=".01" defaultValue={state.settings.freeShippingFrom} required /><small>Use 0 to keep the destination-based rates.</small></label>
      <label>Reporting currency<select name="currency" defaultValue={state.settings.currency}>{Object.keys(currencies).map(currency => <option key={currency}>{currency}</option>)}</select><small>CSV reporting amounts use USD. Order exports also include recorded checkout amounts.</small></label>
      {error && <p className="field-error" role="alert">{error}</p>}{message && <p role="status">{message}</p>}
      <div><button className="admin-button solid">Save settings</button></div>
    </form></Panel>
  </>
}
