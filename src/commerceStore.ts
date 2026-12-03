import { countries, products, type Country, type CountryCode, type Currency, type Product } from './data'
import { breakdown, currencyMinor, deliveryEstimate, formatMinor, shoppingLocale, type MarketSnapshot } from './services'

export type BagLine = { id: string; size: string; color: string; quantity: number }
export type DemoOrder = { id: string; date: string; total: number; currency: Currency; country: CountryCode; count: number; delivery: string }
export type ListingStatus = 'active' | 'draft' | 'archived'
export type Listing = { product: Product; status: ListingStatus; stock: number; reorderAt: number }
export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
export type OrderItem = BagLine & { name: string; sku: string; category: string; unitPrice: number; reserved: boolean }
type CurrencyQuote = {
  lines: number[]; subtotal: number; discount: number; shipping: number; duties: number; tax: number; total: number
}
export type ShopOrder = DemoOrder & {
  source: 'sample' | 'browser'; status: OrderStatus; customer: { name: string; email: string } | null
  items: OrderItem[]; subtotal: number; discount: number; shipping: number; duties: number; tax: number
  promotion?: string; session?: string; tracking?: string; currencyQuote?: CurrencyQuote
  history: { date: string; status: OrderStatus; note?: string }[]
}
export type Promotion = { code: string; percent: number; minimum: number; limit: number; uses: number; expires: string; active: boolean }
export type Activity = { id: string; session: string; date: string; kind: 'visit' | 'view' | 'bag' | 'checkout' | 'wishlist'; product?: string }
export type Settings = { orderPrefix: string; freeShippingFrom: number; currency: Currency }
export type StockChange = { id: string; name: string; date: string; delta: number; reason: string }
export type ClientRequest = { id: string; date: string; name: string; contact: string; kind: 'Bespoke' | 'Contact' | 'Appointment' | 'Newsletter'; summary: string; status: 'open' | 'closed' }
export type CommerceState = {
  catalogue: Record<string, Listing>; orders: ShopOrder[]; promotions: Promotion[]; activity: Activity[]
  stockChanges: StockChange[]; requests: ClientRequest[]; settings: Settings; sampleDay: number
}
export type Result<T> = { ok: true; value: T } | { ok: false; error: string }
export type CheckoutRequest = {
  lines: BagLine[]; customer: { name: string; email: string }; country: Country; currency: Currency
  delivery: 'standard' | 'priority'; code: string; market: MarketSnapshot; session: string; expectedQuote: CurrencyQuote
}

export const day = 86_400_000
export const quoteChanged = 'The estimate changed. Review the updated total and try again.'
export const storageKey = 'hiranya.commerce.v1'
export const orderStatuses: Record<OrderStatus, string> = {
  new: 'New', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded',
}
export const orderTransitions: Record<OrderStatus, OrderStatus[]> = {
  new: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'], shipped: ['delivered'],
  delivered: ['refunded'], cancelled: [], refunded: [],
}
export const isNetOrder = (order: ShopOrder) => !['cancelled', 'refunded'].includes(order.status)
export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100
export const productPrice = (product: Product, country: Country, market: MarketSnapshot) => breakdown(product, country, market).price
const result = <T,>(value: T): Result<T> => ({ ok: true, value })
const failure = (error: string): Result<never> => ({ ok: false, error })

function estimate(subtotal: number, discount: number, country: Country, delivery: CheckoutRequest['delivery'], settings: Settings) {
  const net = roundMoney(subtotal - discount)
  const estimate = deliveryEstimate(net, country, delivery)
  const shipping = delivery === 'standard' && settings.freeShippingFrom > 0 && net >= settings.freeShippingFrom
    ? 0 : estimate.shipping
  const duties = roundMoney(estimate.duties)
  const tax = roundMoney(estimate.tax)
  return { shipping, duties, tax, total: roundMoney(net + shipping + duties + tax) }
}

function sampleOrders(today: number, settings: Settings): ShopOrder[] {
  const names = ['Ananya Rao', 'Meera Shah', 'Ishaan Mehta', 'Nisha Iyer', 'Sara Khan', 'Aditi Menon', 'Rohan Sen', 'Leela Nair', 'Tara Kapoor', 'Vikram Joshi', 'Maya Desai', 'Dev Patel']
  const destinations: CountryCode[] = ['IN', 'IN', 'AE', 'GB', 'IN', 'US', 'SG', 'IN']
  return Array.from({ length: 36 }, (_, index) => {
    const daysAgo = index < 7 ? index : 8 + Math.floor((index - 7) * 2.35)
    const date = new Date(today - daysAgo * day - (index + 1) * 600_000).toISOString()
    const country = countries.find(item => item.code === destinations[(index + Math.floor(index / 7)) % destinations.length])!
    const first = products[(index * 5 + Math.floor(index / 2)) % products.length]
    const selection = index % 7 === 0 ? [first, products[(index + 2) % products.length]] : [first]
    const items = selection.map(product => ({
      id: product.id, name: product.name, sku: product.sku, category: product.category,
      size: product.sizes[0], color: product.colors[0], quantity: 1, unitPrice: product.referencePrice,
      reserved: product.availability !== 'Made to order',
    }))
    const subtotal = roundMoney(items.reduce((amount, item) => amount + item.unitPrice, 0))
    const discount = index % 6 === 0 ? roundMoney(subtotal * 0.1) : 0
    const delivery = index % 4 === 0 ? 'priority' : 'standard'
    const status: OrderStatus = index === 0 ? 'new' : index < 3 ? 'processing' : index < 6 ? 'shipped'
      : index % 15 === 0 ? 'refunded' : index % 11 === 0 ? 'cancelled' : 'delivered'
    const name = names[(index + Math.floor(index / 4)) % names.length]
    return {
      id: `HJ-${1042 - index}`, date, currency: country.currency, country: country.code, count: items.length,
      delivery: delivery === 'priority' ? 'Priority delivery' : 'Standard delivery', source: 'sample', status,
      customer: { name, email: name.toLowerCase().replaceAll(' ', '.') + '@example.com' },
      items, subtotal, discount, ...estimate(subtotal, discount, country, delivery, settings),
      promotion: discount ? 'HIRANYA10' : undefined,
      tracking: ['shipped', 'delivered', 'refunded'].includes(status) ? `HJ-PARCEL-${1042 - index}` : undefined,
      history: status === 'new' ? [{ date, status }] : [{ date, status: 'new' }, { date, status }],
    }
  })
}

export function initialCommerce(legacy: DemoOrder[] = [], now = Date.now()): CommerceState {
  const sampleDay = Math.floor(now / day) * day
  const settings: Settings = { orderPrefix: 'HJ', freeShippingFrom: 0, currency: 'INR' }
  const catalogue = Object.fromEntries(products.map((product, index) => [product.id, {
    product, status: 'active' as const, stock: [9, 3, 18, 12, 0, 5, 0, 14, 8, 4, 0, 6, 2][index] ?? 10, reorderAt: 4,
  }]))
  const orders = [...legacy.map((order): ShopOrder => ({
    ...order, source: 'browser', status: 'new', customer: null, items: [], subtotal: 0,
    discount: 0, shipping: 0, duties: 0, tax: 0, history: [{ date: order.date, status: 'new' }],
  })), ...sampleOrders(sampleDay, settings)]
  const uses = orders.filter(order => order.promotion === 'HIRANYA10').length
  return {
    catalogue, orders, activity: [], stockChanges: [],
    promotions: [{ code: 'HIRANYA10', percent: 10, minimum: 100, limit: 100, uses, expires: '', active: true }],
    requests: [{ id: 'REQ-DEMO', date: new Date(sampleDay - day).toISOString(), name: 'Meera Shah',
      contact: 'meera.shah@example.com', kind: 'Bespoke', summary: '22K yellow gold anniversary ring with an oval gemstone.', status: 'open' }],
    settings, sampleDay,
  }
}

export function validateBag(catalogue: CommerceState['catalogue'], lines: BagLine[]) {
  const quantities = new Map<string, number>()
  for (const line of lines) {
    const listing = catalogue[line.id]
    if (!listing || listing.status !== 'active') return `${listing?.product.name ?? 'A piece'} is no longer available.`
    const { product, stock } = listing
    if (!product.sizes.includes(line.size) || !product.colors.includes(line.color)) return `Choose the current options for ${product.name}.`
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 10) return `Choose a valid quantity for ${product.name}.`
    const total = (quantities.get(line.id) ?? 0) + line.quantity
    quantities.set(line.id, total)
    if (product.availability !== 'Made to order' && total > stock) return stock ? `Only ${stock} of ${product.name} available.` : `${product.name} is out of stock.`
  }
  return ''
}

export function promotionValue(promotions: Promotion[], rawCode: string, subtotal: number, now = Date.now()): Result<number> {
  const code = rawCode.trim().toUpperCase()
  if (!code) return result(0)
  const promotion = promotions.find(item => item.code === code)
  if (!promotion?.active) return failure('This offer code is unavailable.')
  if (promotion.expires && now >= Date.parse(promotion.expires + 'T00:00:00Z') + day) return failure('This offer has expired.')
  if (promotion.limit && promotion.uses >= promotion.limit) return failure('This offer has reached its redemption limit.')
  if (subtotal < promotion.minimum) return failure('This bag is below the offer minimum.')
  return result(roundMoney(subtotal * promotion.percent / 100))
}

export function checkoutQuote(state: CommerceState, request: Pick<CheckoutRequest, 'lines' | 'country' | 'delivery' | 'code' | 'market'>) {
  const items = request.lines.flatMap(line => {
    const listing = state.catalogue[line.id]
    if (!listing) return []
    const { product } = listing
    return [{
      ...line, name: product.name, sku: product.sku, category: product.category,
      unitPrice: productPrice(product, request.country, request.market), reserved: product.availability !== 'Made to order',
    }]
  })
  const subtotal = roundMoney(items.reduce((total, item) => total + item.unitPrice * item.quantity, 0))
  const promotion = promotionValue(state.promotions, request.code, subtotal)
  const discount = promotion.ok ? promotion.value : 0
  return {
    items, subtotal, discount, ...estimate(subtotal, discount, request.country, request.delivery, state.settings),
    promotionError: promotion.ok ? '' : promotion.error, stockError: validateBag(state.catalogue, request.lines),
  }
}

// Round each displayed line once and derive totals from those same minor-unit amounts.
export function quoteInCurrency(quote: ReturnType<typeof checkoutQuote>, currency: Currency): CurrencyQuote {
  const lines = quote.items.map(item => currencyMinor(item.unitPrice * item.quantity, currency))
  const subtotal = lines.reduce((total, line) => total + line, 0)
  const discount = Math.min(subtotal, currencyMinor(quote.discount, currency))
  const shipping = currencyMinor(quote.shipping, currency)
  const duties = currencyMinor(quote.duties, currency)
  const tax = currencyMinor(quote.tax, currency)
  return { lines, subtotal, discount, shipping, duties, tax, total: subtotal - discount + shipping + duties + tax }
}

export function orderCurrencyTotal(order: ShopOrder, locale = shoppingLocale(order.country)) {
  return formatMinor(order.currencyQuote?.total ?? currencyMinor(order.total, order.currency), order.currency, locale)
}

function changeStock(state: CommerceState, items: OrderItem[], direction: 1 | -1, reason: string, date: string) {
  const catalogue = { ...state.catalogue }
  const entries: StockChange[] = []
  for (const item of items) {
    if (!item.reserved || !catalogue[item.id]) continue
    const listing = catalogue[item.id]
    const delta = direction * item.quantity
    catalogue[item.id] = { ...listing, stock: listing.stock + delta }
    entries.push({ id: item.id, date, delta, reason, name: item.name })
  }
  return { catalogue, stockChanges: [...entries, ...state.stockChanges].slice(0, 180) }
}

export function placeOrder(state: CommerceState, request: CheckoutRequest): Result<{ state: CommerceState; order: ShopOrder }> {
  if (!request.lines.length) return failure('Your shopping bag is empty.')
  const quote = checkoutQuote(state, request)
  const { items, subtotal, discount, shipping, duties, tax, total, stockError, promotionError } = quote
  if (stockError || promotionError) return failure(stockError || promotionError)
  const currencyQuote = quoteInCurrency(quote, request.currency)
  if (JSON.stringify(currencyQuote) !== JSON.stringify(request.expectedQuote)) return failure(quoteChanged)
  const date = new Date().toISOString()
  const id = `${state.settings.orderPrefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
  const promotion = request.code.trim().toUpperCase() || undefined
  const order: ShopOrder = {
    id, date, total, currency: request.currency, country: request.country.code,
    count: items.reduce((count, item) => count + item.quantity, 0),
    delivery: request.delivery === 'priority' ? 'Priority delivery' : 'Standard delivery',
    status: 'new', source: 'browser', session: request.session, customer: request.customer,
    items, subtotal, discount, shipping, duties, tax, promotion, history: [{ date, status: 'new' }],
    currencyQuote,
  }
  return result({
    order,
    state: {
      ...state, ...changeStock(state, items, -1, id, date), orders: [order, ...state.orders],
      promotions: state.promotions.map(item => item.code === promotion ? { ...item, uses: item.uses + 1 } : item),
    },
  })
}

export function transitionOrder(state: CommerceState, id: string, status: OrderStatus, tracking = '', note = ''): Result<CommerceState> {
  const order = state.orders.find(item => item.id === id)
  if (!order || !orderTransitions[order.status].includes(status)) return failure('This order status changed. Select an available action.')
  if (status === 'shipped' && !tracking.trim()) return failure('Enter an example tracking reference.')
  const date = new Date().toISOString()
  const operations = status === 'cancelled' || status === 'refunded' ? changeStock(state, order.items, 1, `${orderStatuses[status]} · ${id}`, date) : {}
  return result({
    ...state, ...operations,
    orders: state.orders.map(item => item.id === id ? {
      ...item, status, tracking: tracking.trim() || item.tracking,
      history: [...item.history, { status, date, note: note.trim() || undefined }],
    } : item),
  })
}

export function saveListing(state: CommerceState, listing: Listing, existingId?: string): Result<CommerceState> {
  const { product, stock, reorderAt } = listing
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(product.id) || ['__proto__', 'constructor', 'prototype'].includes(product.id)) return failure('Use a valid product slug.')
  if (existingId ? !Object.hasOwn(state.catalogue, existingId) || existingId !== product.id : Object.hasOwn(state.catalogue, product.id)) return failure('This product slug is already in use or has changed.')
  if (Object.values(state.catalogue).some(item => item.product.id !== existingId && item.product.sku.toLowerCase() === product.sku.toLowerCase())) return failure('This SKU is already in use.')
  if (![stock, reorderAt].every(value => Number.isSafeInteger(value) && value >= 0 && value <= 99999)) return failure('Enter whole stock quantities between 0 and 99,999.')
  const previous = existingId ? state.catalogue[existingId].stock : 0
  const stockChanges = previous === stock ? state.stockChanges : [{
    id: product.id, name: product.name, date: new Date().toISOString(), delta: stock - previous, reason: 'Catalogue edit',
  }, ...state.stockChanges].slice(0, 180)
  return result({ ...state, catalogue: { ...state.catalogue, [product.id]: listing }, stockChanges })
}

export function adjustStock(state: CommerceState, id: string, delta: number, reason: string): Result<CommerceState> {
  const listing = Object.hasOwn(state.catalogue, id) ? state.catalogue[id] : undefined
  if (!listing || !Number.isSafeInteger(delta) || delta === 0 || !reason.trim()) return failure('Choose a product, quantity change and reason.')
  const stock = listing.stock + delta
  if (stock < 0 || stock > 99999) return failure('The resulting stock must be between 0 and 99,999.')
  return result({
    ...state, catalogue: { ...state.catalogue, [id]: { ...listing, stock } },
    stockChanges: [{ id, name: listing.product.name, date: new Date().toISOString(), delta, reason: reason.trim() }, ...state.stockChanges].slice(0, 180),
  })
}

export function savePromotion(state: CommerceState, promotion: Promotion): Result<CommerceState> {
  if (!/^[A-Z0-9-]{3,24}$/.test(promotion.code)) return failure('Use 3–24 letters, numbers or hyphens for the code.')
  if (!Number.isFinite(promotion.percent) || promotion.percent < 1 || promotion.percent > 90) return failure('Enter a discount from 1% to 90%.')
  if (!Number.isFinite(promotion.minimum) || promotion.minimum < 0 || !Number.isSafeInteger(promotion.limit) || promotion.limit < 0) return failure('Enter a valid minimum and redemption limit.')
  if (promotion.expires && !/^\d{4}-\d{2}-\d{2}$/.test(promotion.expires)) return failure('Enter an expiry date.')
  const previous = state.promotions.find(item => item.code === promotion.code)
  return result({
    ...state, promotions: [{ ...promotion, uses: previous?.uses ?? 0 }, ...state.promotions.filter(item => item.code !== promotion.code)],
  })
}

export function safeImageSource(file: string) {
  if (/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(file)) return file
  return /^[a-z0-9.-]+\.webp$/i.test(file) ? `/images/${file}` : '/images/collection-gold.webp'
}

