import { day, isNetOrder, roundMoney, type CommerceState, type ShopOrder } from '../commerceStore'
import { countries, type CountryCode } from '../data'

export type ReportDays = 7 | 30 | 90
export type ReportSource = 'all' | 'browser'
const dateLabel = new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const label = (code: CountryCode) => countries.find(country => country.code === code)?.label ?? code

export function report(state: CommerceState, days: ReportDays, source: ReportSource, now = Date.now()) {
  const today = Math.floor(now / day) * day
  const start = today - (days - 1) * day
  function window(begin: number, end: number) {
    const orders = state.orders.filter(order => {
      const timestamp = Date.parse(order.date)
      return timestamp >= begin && timestamp < end && (source === 'all' || order.source === 'browser')
    })
    const paid = orders.filter(isNetOrder)
    const activity = state.activity.filter(event => Date.parse(event.date) >= begin && Date.parse(event.date) < end)
    const sessions = new Set(activity.map(event => event.session))
    const sampleVisits = source === 'all' ? Array.from({ length: 85 }, (_, index) => {
      const timestamp = state.sampleDay - index * day
      return timestamp >= begin && timestamp < end ? 27 + (index * 13 % 28) : 0
    }).reduce((a, b) => a + b, 0) : 0
    const sampleOrders = paid.filter(order => order.source === 'sample').length
    const converted = new Set(paid.flatMap(order => order.session && sessions.has(order.session) ? [order.session] : []))
    const visits = sessions.size + sampleVisits
    const revenue = roundMoney(paid.reduce((amount, order) => amount + order.subtotal - order.discount, 0))
    const gross = roundMoney(paid.reduce((amount, order) => amount + order.subtotal, 0))
    const refunds = roundMoney(orders.filter(order => order.status === 'refunded').reduce((sum, order) => sum + order.total, 0))
    const paidWithItems = paid.filter(order => order.items.length)
    const average = paidWithItems.length ? roundMoney(revenue / paidWithItems.length) : 0
    const conversion = visits ? (converted.size + sampleOrders) / visits : 0
    return { orders, paid, activity, sampleVisits, sampleOrders, converted: converted.size + sampleOrders, visits, revenue, average, conversion, gross, refunds }
  }
  const current = window(start, today + day)
  const previous = window(start - days * day, start)
  const trend = Array.from({ length: days }, (_, index) => {
    const timestamp = start + index * day
    const { revenue, orders } = window(timestamp, timestamp + day)
    return { date: dateLabel.format(timestamp), isoDate: new Date(timestamp).toISOString().slice(0, 10), revenue, orders: orders.length }
  })
  const products = new Map<string, { id: string; name: string; units: number; revenue: number }>()
  const regions = new Map<string, number>()
  const categories = new Map<string, number>()
  for (const order of current.paid) {
    regions.set(label(order.country), (regions.get(label(order.country)) ?? 0) + 1)
    for (const item of order.items) {
      const row = products.get(item.id) ?? { id: item.id, name: item.name, units: 0, revenue: 0 }
      const net = item.unitPrice * item.quantity * (order.subtotal ? 1 - order.discount / order.subtotal : 0)
      row.units += item.quantity
      row.revenue += net
      products.set(item.id, row)
      categories.set(item.category, (categories.get(item.category) ?? 0) + net)
    }
  }
  const totals = Array.from(products.values()).sort((a, b) => b.revenue - a.revenue)
  const stages = [
    { label: 'Store sessions', count: current.visits },
    { label: 'Product views', count: new Set(current.activity.filter(event => event.kind === 'view').map(event => event.session)).size + Math.round(current.sampleVisits * .58) },
    { label: 'Added to bag', count: new Set(current.activity.filter(event => event.kind === 'bag').map(event => event.session)).size + Math.round(current.sampleVisits * .19) },
    { label: 'Started checkout', count: new Set(current.activity.filter(event => event.kind === 'checkout').map(event => event.session)).size + Math.round(current.sampleVisits * .11) },
    { label: 'Placed an active order', count: current.converted },
  ]
  return {
    ...current, previous, trend, products: totals,
    regions: Array.from(regions.entries()).sort((a, b) => b[1] - a[1]),
    categories: Array.from(categories.entries()).sort((a, b) => b[1] - a[1]),
    stages,
  }
}

export function customers(orders: ShopOrder[]) {
  const people = new Map<string, { name: string; email: string; country: CountryCode; latest: string; orders: ShopOrder[]; spent: number }>()
  for (const order of orders.slice().sort((a, b) => b.date.localeCompare(a.date))) {
    if (!order.customer) continue
    const contact = order.customer
    const person = people.get(contact.email) ?? { ...contact, country: order.country, latest: order.date, orders: [], spent: 0 }
    person.orders.push(order)
    if (isNetOrder(order)) person.spent += order.total
    people.set(contact.email, person)
  }
  return Array.from(people.values()).sort((a, b) => b.latest.localeCompare(a.latest))
}

export function downloadCsv(filename: string, header: string[], rows: (string | number)[][]) {
  function cell(value: string | number) {
    const raw = String(value)
    const valueForSpreadsheet = typeof value === 'string' && /^[\s]*[=+\-@\t\r]/.test(raw) ? "'" + raw : raw
    return '"' + valueForSpreadsheet.replaceAll('"', '""') + '"'
  }
  const file = new Blob(['\ufeff', [header, ...rows].map(row => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
