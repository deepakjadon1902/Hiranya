import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ChartNoAxesCombined, Download, PackageCheck, ShoppingBag, Wallet } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useCommerce } from '../commerce'
import { roundMoney } from '../commerceStore'
import { currencyAmount } from '../services'
import { downloadCsv, report, type ReportDays, type ReportSource } from './analytics'
import { Badge, Blank, OrderTable, Panel, ScreenTitle, Table, useAdminMoney } from './ui'

function Change({ current, previous }: { current: number; previous: number }) {
  if (!previous) return <small>{current ? 'New activity this period' : 'No activity this period'}</small>
  const shift = Math.round((current - previous) / previous * 100)
  return <small className={shift >= 0 ? 'admin-delta-up' : 'admin-delta-down'}>{shift > 0 ? '+' : ''}{shift}% vs previous period</small>
}

export default function Dashboard({ detailed = false }: { detailed?: boolean }) {
  const { state } = useCommerce()
  const money = useAdminMoney()
  const [days, setDays] = useState<ReportDays>(30)
  const [source, setSource] = useState<ReportSource>('all')
  const data = useMemo(() => report(state, days, source), [state, days, source])
  const currency = state.settings.currency
  const trend = data.trend.map(point => ({ ...point, displayRevenue: currencyAmount(point.revenue, currency) }))
  const number = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-GB', { maximumFractionDigits: 0 })
  const compact = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-GB', { notation: 'compact', maximumFractionDigits: 1 })
  const percent = (amount: number) => (amount * 100).toFixed(1) + '%'
  const latest = data.orders.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const lowStock = Object.values(state.catalogue).filter(item => item.status === 'active' && item.product.availability === 'Available' && item.stock <= item.reorderAt).sort((a, b) => a.stock - b.stock)
  const metrics = [
    { title: 'Net product sales', value: money(data.revenue), current: data.revenue, previous: data.previous.revenue, Icon: Wallet },
    { title: 'Orders placed', value: number.format(data.orders.length), current: data.orders.length, previous: data.previous.orders.length, Icon: ShoppingBag },
    { title: 'Average order value', value: money(data.average), current: data.average, previous: data.previous.average, Icon: ChartNoAxesCombined },
    { title: 'Session conversion', value: percent(data.conversion), current: data.conversion, previous: data.previous.conversion, Icon: Activity },
  ]
  function exportReport() {
    downloadCsv('hiranya-sales-report.csv', ['Day (UTC)', 'Net product sales USD', 'Orders placed'],
      data.trend.map(point => [point.isoDate, roundMoney(point.revenue), point.orders]))
  }
  return <>
    <ScreenTitle title={detailed ? 'Sales & analytics' : 'Store overview'} actions={<>
      <label className="admin-inline-field"><span className="sr-only">Data source</span><select value={source} onChange={event => setSource(event.target.value as ReportSource)}><option value="all">Sample + browser</option><option value="browser">Browser only</option></select></label>
      <label className="admin-inline-field"><span className="sr-only">Reporting period</span><select value={days} onChange={event => setDays(Number(event.target.value) as ReportDays)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></label>
      {detailed && <button className="admin-button outline" type="button" onClick={exportReport}><Download size={16} /> Export report</button>}
    </>}>{source === 'all' ? 'Sample data and activity recorded in this browser.' : 'Orders and storefront activity recorded in this browser.'}</ScreenTitle>
    <div className="admin-metrics">{metrics.map(({ title, value, current, previous, Icon }) => <article className="admin-metric" key={title}>
      <div><span>{title}</span><Icon size={18} aria-hidden="true" /></div><strong title={value}>{value}</strong><Change current={current} previous={previous} />
    </article>)}</div>
    <div className="admin-columns admin-overview-charts">
      <Panel title="Sales over time" subtitle={`Net merchandise after discounts and reversals · ${currency}`}>
        <div className="admin-chart">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 600, height: 265 }}>
            <AreaChart data={trend} margin={{ left: 0, right: 12, top: 12, bottom: 3 }}>
              <defs><linearGradient id="admin-sales-fill" x1="0%" x2="0%" y1="0%" y2="100%"><stop stopColor="#be946e" stopOpacity=".46" /><stop offset="100%" stopColor="#be946e" stopOpacity=".04" /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="#e7ded2" strokeDasharray="4 4" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={28} tick={{ fill: '#6d5b52', fontSize: 11 }} />
              <YAxis width={50} tickLine={false} axisLine={false} tick={{ fill: '#6d5b52', fontSize: 11 }} tickFormatter={value => compact.format(Number(value))} domain={[0, 'auto']} />
              <Tooltip formatter={(value) => [`${currency} ${number.format(Number(value))}`, 'Net sales']} />
              <Area type="monotone" dataKey="displayRevenue" stroke="#784653" strokeWidth={2} fill="url(#admin-sales-fill)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Storefront activity" subtitle="Unique sessions at each stage">
        <div className="admin-funnel">{data.stages.map(stage => <div key={stage.label}><div><span>{stage.label}</span><strong>{number.format(stage.count)}</strong></div>
          <progress aria-label={stage.label} value={stage.count} max={Math.max(1, data.visits, stage.count)} />
        </div>)}</div>
      </Panel>
    </div>
    {detailed ? <>
      <div className="admin-columns">
        <Panel title="Best-selling pieces" subtitle="Ranked by net merchandise sales">
          {data.products.length ? <Table label="Best-selling products" columns={['Piece', 'Units', 'Net sales']}>{data.products.slice(0, 12).map(row => <tr key={row.id}><td>{row.name}</td><td>{row.units}</td><td className="admin-amount">{money(row.revenue)}</td></tr>)}</Table> : <Blank>Sales will appear as demo orders are recorded.</Blank>}
        </Panel>
        <Panel title="Sales by category">
          {data.categories.length ? <Table label="Sales by category" columns={['Category', 'Net sales']}>{data.categories.map(([name, amount]) => <tr key={name}><td>{name}</td><td className="admin-amount">{money(amount)}</td></tr>)}</Table> : <Blank>No category sales in this period.</Blank>}
        </Panel>
      </div>
      <div className="admin-columns">
        <Panel title="Orders by destination">
          {data.regions.length ? <Table label="Destination totals" columns={['Destination', 'Active orders']}>{data.regions.map(([name, count]) => <tr key={name}><td>{name}</td><td>{count}</td></tr>)}</Table> : <Blank>No destination data for this period.</Blank>}
        </Panel>
        <Panel title="Sales reconciliation">
          <dl className="admin-totals">
            <div><dt>Merchandise before discounts</dt><dd>{money(data.gross, 2)}</dd></div>
            <div><dt>Discounts on active orders</dt><dd>{money(data.gross - data.revenue, 2)}</dd></div>
            <div><dt>Net merchandise</dt><dd>{money(data.revenue, 2)}</dd></div>
            <div><dt>Refunded order totals</dt><dd>{money(data.refunds, 2)}</dd></div>
            <div><dt>Wishlist saves</dt><dd>{data.activity.filter(event => event.kind === 'wishlist').length}</dd></div>
          </dl>
        </Panel>
      </div>
    </> : <div className="admin-columns admin-overview-bottom">
      <Panel title="Recent orders" action={<Link className="admin-text-link" to="/admin/orders">All orders</Link>}><OrderTable orders={latest} /></Panel>
      <Panel title="Stock to review" subtitle="Published, ready-to-ship pieces at their reorder point" action={<Link className="admin-text-link" to="/admin/inventory">Inventory</Link>}>
        {lowStock.length ? <ul className="admin-stock-list">{lowStock.slice(0, 5).map(item => <li key={item.product.id}><span><strong>{item.product.name}</strong><small>{item.product.sku}</small></span><Badge tone={item.stock ? 'pending' : 'critical'}>{item.stock} left</Badge></li>)}</ul>
          : <Blank><PackageCheck size={18} /> Stock is above the reorder points.</Blank>}
      </Panel>
    </div>}
  </>
}
