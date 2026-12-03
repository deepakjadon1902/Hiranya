import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { ArrowUpRight, Boxes, ChartNoAxesCombined, Gem, Inbox, LayoutDashboard, ReceiptText, Settings2, Tag, Users } from 'lucide-react'
import Dashboard from './Dashboard'
import { Inventory, Products } from './Catalogue'
import { Customers, Discounts, OrderDetail, Orders, Requests, Settings } from './Operations'
import './admin.css'

const sections = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/products', label: 'Products', icon: Gem },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/discounts', label: 'Discounts', icon: Tag },
  { to: '/admin/requests', label: 'Client requests', icon: Inbox },
  { to: '/admin/reports', label: 'Reports', icon: ChartNoAxesCombined },
  { to: '/admin/settings', label: 'Settings', icon: Settings2 },
]

export default function Admin() {
  return <div className="admin-shell">
    <a className="skip-link" href="#admin-content">Skip to admin content</a>
    <aside className="admin-sidebar">
      <Link className="admin-brand" to="/admin"><img src="/hiranya.svg" alt="" /><span><strong>HIRANYA</strong><small>Store administration</small></span></Link>
      <nav aria-label="Admin navigation">{sections.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/admin'}><Icon size={18} strokeWidth={1.65} aria-hidden="true" />{label}</NavLink>)}</nav>
      <Link to="/" className="admin-store-link">View storefront <ArrowUpRight size={14} aria-hidden="true" /></Link>
    </aside>
    <div className="admin-main">
      <header className="admin-top"><span>Hiranya Fine Jewels</span><span className="admin-demo"><span aria-hidden="true" />Browser-local demo</span></header>
      <main className="admin-content" id="admin-content" tabIndex={-1}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="products" element={<Products />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="customers" element={<Customers />} />
          <Route path="discounts" element={<Discounts />} />
          <Route path="requests" element={<Requests />} />
          <Route path="reports" element={<Dashboard detailed />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  </div>
}
