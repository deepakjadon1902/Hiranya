import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { MoveDownRight, MoveUpRight } from 'lucide-react'
import { countries, currencies, type CountryCode, type Currency } from '../data'
import { currencyAmount, marketData, metals, ounce, periods, utcTime, type MetalSymbol, type Period } from '../services'
import { useShop } from '../shop'
import { Breadcrumb, PageIntro, Select } from '../components/Common'

const referenceRows: { name: string; symbol: MetalSymbol; fineness: number }[] = [
  { name: 'Gold 24K', symbol: 'XAU', fineness: 1 }, { name: 'Gold 22K', symbol: 'XAU', fineness: 22 / 24 },
  { name: 'Gold 18K', symbol: 'XAU', fineness: 0.75 }, { name: 'Silver 999', symbol: 'XAG', fineness: 0.999 },
  { name: 'Silver 925', symbol: 'XAG', fineness: 0.925 }, { name: 'Platinum spot', symbol: 'XPT', fineness: 1 },
]

export default function Market() {
  const { money, market, country, preferences, setPreferences } = useShop()
  const [metal, setMetal] = useState<MetalSymbol>('XAU')
  const [period, setPeriod] = useState<Period>('7D')
  const [unit, setUnit] = useState('oz')
  const factor = unit === 'g' ? ounce : 1
  const points = useMemo(() => marketData.history(market, metal, period).map(point => ({
    ...point, value: currencyAmount(point.usdPerOunce / factor, preferences.currency),
  })), [market, metal, period, factor, preferences.currency])
  const change = points[points.length - 1].usdPerOunce - points[0].usdPerOunce
  const percent = 100 * change / points[0].usdPerOunce
  const number = new Intl.NumberFormat(`en-${country.code}`, { maximumFractionDigits: unit === 'g' ? 2 : 0 })
  const chartDate = new Intl.DateTimeFormat('en-GB', period === '24H'
    ? { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }
    : { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return <div className="market-page">
    <div className="section-shell"><Breadcrumb items={[{ label: 'Precious metal rates' }]} /></div>
    <PageIntro eyebrow="Hiranya · Market references" title="Precious metal rates"><p>Follow illustrative gold, silver and platinum prices, and see how metal value is reflected in fine jewellery.</p></PageIntro>
    <section className="section-shell market-shell">
      <div className="market-context">
        <span className="demo-tag">Demo data</span><span className="market-session"><span className="ticker-dot" /> Simulated session</span><time dateTime={new Date(market.timestamp).toISOString()}>Refreshed {utcTime(market.timestamp)}</time>
        <div className="market-selectors">
          <div className="field"><label htmlFor="market-country">Country</label><Select id="market-country" value={country.code} options={countries.map(item => ({ value: item.code, label: item.label }))} onChange={code => {
            const target = countries.find(item => item.code === (code as CountryCode))!
            setPreferences({ ...preferences, country: target.code, currency: target.currency })
          }} /></div>
          <div className="field"><label htmlFor="market-currency">Currency</label><Select id="market-currency" value={preferences.currency} onChange={currency => setPreferences({ ...preferences, currency: currency as Currency })} options={Object.keys(currencies).map(value => ({ value, label: value }))} /></div>
          <div className="field"><label htmlFor="market-unit">Unit</label><Select id="market-unit" value={unit} onChange={setUnit} options={[{ value: 'oz', label: 'Troy oz' }, { value: 'g', label: 'Gram' }]} /></div>
        </div>
      </div>
      <div className="metal-cards" aria-label="Select a metal">{(Object.keys(metals) as MetalSymbol[]).map(symbol => {
        const rate = market.rates[symbol]
        return <button className="metal-card" type="button" key={symbol} aria-pressed={metal === symbol} onClick={() => setMetal(symbol)}>
          <span><span>{metals[symbol]} spot</span><small>{symbol}</small></span><strong>{money(rate.usdPerOunce / factor, 2, true)}</strong><span className={rate.change >= 0 ? 'rate-up' : 'rate-down'}>{rate.change >= 0 ? <MoveUpRight size={13} /> : <MoveDownRight size={13} />}{rate.change > 0 ? '+' : ''}{rate.change.toFixed(2)}% · 24h</span>
        </button>
      })}</div>
      <div className="market-chart">
        <div className="chart-heading"><div><p className="eyebrow">{metal} · {preferences.currency} per {unit === 'g' ? 'gram' : 'troy ounce'}</p><h2>{metals[metal]} reference history</h2>
          <p className={change >= 0 ? 'rate-up' : 'rate-down'}>{change > 0 ? '+' : ''}{money(change / factor, 2)} ({percent > 0 ? '+' : ''}{percent.toFixed(2)}%)</p></div>
          <div className="periods" aria-label="Chart period">{(Object.keys(periods) as Period[]).map(value => <button type="button" key={value} aria-pressed={value === period} onClick={() => setPeriod(value)}>{value}</button>)}</div>
        </div>
        <div className="chart-surface" role="group" aria-label={`${period} simulated ${metals[metal].toLowerCase()} chart`}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}><AreaChart data={points} margin={{ top: 8, left: 6, right: 14, bottom: 8 }}>
            <defs><linearGradient id="market-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--gold)" stopOpacity={0.3} /><stop offset="100%" stopColor="var(--gold)" stopOpacity={0.02} /></linearGradient></defs>
            <CartesianGrid stroke="var(--line)" vertical={false} strokeDasharray="3 4" />
            <XAxis dataKey="timestamp" minTickGap={38} tickFormatter={value => chartDate.format(value)} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
            <YAxis domain={['auto', 'auto']} tickFormatter={value => number.format(value)} width={64} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
            <Tooltip formatter={value => [number.format(Number(value)), 'Demo reference']} labelFormatter={label => utcTime(Number(label))} />
            <Area key={`${metal}-${period}-${unit}`} type="monotone" dataKey="value" stroke="var(--gold)" strokeWidth={2} fill="url(#market-fill)" isAnimationActive={false} />
          </AreaChart></ResponsiveContainer>
        </div>
      </div>
      <div className="market-table-section"><div className="section-title"><p className="eyebrow">Demo data · {country.label}</p><h2>Metal and fineness references</h2></div>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Metal and fineness reference table"><table><thead><tr><th scope="col">Metal</th><th scope="col">International spot<br />USD / troy ounce</th><th scope="col">Converted metal<br />{preferences.currency} / gram</th><th scope="col">Local retail reference<br />{preferences.currency} / gram</th></tr></thead>
        <tbody>{referenceRows.map(row => {
          const spot = market.rates[row.symbol].usdPerOunce
          const weight = spot * row.fineness / ounce
          return <tr key={row.name}><th scope="row">{row.name}</th><td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(spot)}</td><td>{money(weight, 2, true)}</td><td>{money(weight * (1.035 + country.duties), 2, true)}</td></tr>
        })}</tbody></table></div>
      </div>
      <div className="market-education"><h2>From reference rate to jewellery price</h2><div>
        <p><strong>International spot</strong> is the simulated value of the pure metal in US dollars per troy ounce. <strong>Converted metal value</strong> applies the demo exchange rate, gram conversion and stated fineness.</p>
        <p><strong>Local retail reference</strong> adds an illustrative local premium. A <strong>jewellery selling price</strong> also reflects metal weight, setting, workmanship and any stones. Delivery, duties and taxes appear separately at checkout.</p>
        <Link to="/legal/pricing" className="text-link">Read the pricing information</Link>
      </div></div>
    </section>
  </div>
}
