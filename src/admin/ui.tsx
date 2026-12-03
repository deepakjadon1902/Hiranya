import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Inbox, Search } from 'lucide-react'
import { useCommerce } from '../commerce'
import { orderStatuses, roundMoney, type OrderStatus, type ShopOrder } from '../commerceStore'
import { countries } from '../data'
import { currencyDigits, formatMoney } from '../services'
import { downloadCsv } from './analytics'

export const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
export const dateOnly = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })
export const countryName = (code: string) => countries.find(country => country.code === code)?.label ?? code

export function useAdminMoney() {
  const { state } = useCommerce()
  return (amount: number, fraction = 0) => formatMoney(amount, state.settings.currency, fraction)
}

export function ScreenTitle({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return <header className="admin-page-title"><div><h1>{title}</h1>{children && <p>{children}</p>}</div>{actions && <div className="admin-actions">{actions}</div>}</header>
}

export function Panel({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return <section className="admin-panel"><header><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</header>{children}</section>
}

export function SearchField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="admin-search"><Search size={16} aria-hidden="true" /><span className="sr-only">{label}</span><input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={label} /></label>
}

export function Table({ label, columns, children }: { label: string; columns: string[]; children: ReactNode }) {
  return <div className="admin-table-scroll" role="region" tabIndex={0} aria-label={label}><table><thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
}

export function Blank({ children }: { children: ReactNode }) {
  return <p className="admin-empty"><Inbox size={22} aria-hidden="true" />{children}</p>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'positive' | 'pending' | 'critical' }) {
  return <span className={`admin-badge tone-${tone}`}>{children}</span>
}

export function Status({ status }: { status: OrderStatus }) {
  const tone = status === 'delivered' || status === 'shipped' ? 'positive'
    : status === 'cancelled' || status === 'refunded' ? 'critical' : 'pending'
  return <Badge tone={tone}>{orderStatuses[status]}</Badge>
}

export function OrderTable({ orders }: { orders: ShopOrder[] }) {
  const money = useAdminMoney()
  if (!orders.length) return <Blank>No orders match this view.</Blank>
  return <Table label="Orders" columns={['Order', 'Customer', 'Date', 'Status', 'Total']} >{orders.map(order => <tr key={order.id}>
    <td><Link className="admin-order-link" to={`/admin/orders/${order.id}`}>{order.id}<ArrowUpRight size={13} aria-hidden="true" /></Link><small>{order.source === 'sample' ? 'Sample' : 'Browser order'}</small></td>
    <td>{order.customer?.name ?? 'Guest'}<small>{countryName(order.country)}</small></td>
    <td>{dateOnly.format(new Date(order.date))}</td><td><Status status={order.status} /></td><td className="admin-amount">{money(order.total, 2)}</td>
  </tr>)}</Table>
}

export function exportOrders(orders: ShopOrder[], filename = 'hiranya-orders.csv') {
  downloadCsv(filename, ['Order', 'Date', 'Customer', 'Destination', 'Status', 'Source', 'Subtotal USD', 'Discount USD', 'Total USD', 'Checkout Currency', 'Recorded Checkout Total'],
    orders.map(order => [order.id, order.date, order.customer?.name ?? 'Guest', countryName(order.country), orderStatuses[order.status],
      order.source, roundMoney(order.subtotal), roundMoney(order.discount), roundMoney(order.total),
      order.currencyQuote ? order.currency : '', order.currencyQuote ? order.currencyQuote.total / 10 ** currencyDigits(order.currency) : '']))
}
