import { currencies, type Country, type CountryCode, type Currency, type Language, type Product } from './data'

export interface ExchangeRateProvider {
  usdTo(currency: Currency): number
}
export const exchangeRates: ExchangeRateProvider = { usdTo: currency => currencies[currency] }
export function currencyAmount(usd: number, currency: Currency) {
  return usd * exchangeRates.usdTo(currency)
}
const moneyFormatters = new Map<string, Intl.NumberFormat>()
export const languageTags: Record<Language, string> = { English: 'en', Français: 'fr', Deutsch: 'de', العربية: 'ar', हिन्दी: 'hi' }
export function shoppingLocale(country: CountryCode | undefined, language: Language = 'English') {
  return country ? `${languageTags[language]}-${country}` : languageTags[language]
}

function currencyFormatter(locale: string, currency: Currency, code: boolean, digits?: number) {
  const key = `${locale}:${currency}:${digits}:${code}`
  let formatter = moneyFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency', currency, currencyDisplay: code ? 'code' : 'narrowSymbol',
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    })
    moneyFormatters.set(key, formatter)
  }
  return formatter
}
export function formatMoney(usd: number, currency: Currency, digits = 0, code = false, country?: Country) {
  const locale = shoppingLocale(country?.code ?? (currency === 'INR' ? 'IN' : 'GB'))
  return currencyFormatter(locale, currency, code, Math.min(digits, currencyDigits(currency))).format(currencyAmount(usd, currency))
}
export function currencyDigits(currency: Currency) {
  return currencyFormatter('en', currency, true).resolvedOptions().maximumFractionDigits ?? 2
}
export function currencyMinor(usd: number, currency: Currency) {
  return Math.round(currencyAmount(usd, currency) * 10 ** currencyDigits(currency))
}
export function formatMinor(minor: number, currency: Currency, locale: string) {
  return currencyFormatter(locale, currency, true).format(minor / 10 ** currencyDigits(currency))
}

export const ounce = 31.1034768
export const metals = { XAU: 'Gold', XAG: 'Silver', XPT: 'Platinum' } as const
export type MetalSymbol = keyof typeof metals
export type Period = '24H' | '7D' | '30D' | '1Y'
export const periods: Record<Period, number> = { '24H': 1, '7D': 7, '30D': 30, '1Y': 365 }
export type Rate = { usdPerOunce: number; change: number }
export type MarketSnapshot = { timestamp: number; rates: Record<MetalSymbol, Rate>; kind: 'demo' }
export type MarketPoint = { timestamp: number; usdPerOunce: number }
export interface MarketDataProvider {
  snapshot(): MarketSnapshot
  history(snapshot: MarketSnapshot, metal: MetalSymbol, period: Period): MarketPoint[]
  refreshInterval: number
}
const baseline = { XAU: 3294.8, XAG: 34.82, XPT: 1282.6 }
const direction = { XAU: 0.42, XAG: -0.18, XPT: 0.27 }
const refreshInterval = 60_000

export const marketData: MarketDataProvider = {
  refreshInterval,
  snapshot() {
    const timestamp = Math.floor(Date.now() / refreshInterval) * refreshInterval
    const phase = timestamp / refreshInterval
    const rates = (Object.keys(baseline) as MetalSymbol[]).reduce((result, metal, index) => {
      const variation = Math.sin(phase / 5 + index) * 0.12
      result[metal] = { usdPerOunce: baseline[metal] * (1 + variation / 100), change: direction[metal] + variation }
      return result
    }, {} as Record<MetalSymbol, Rate>)
    return { timestamp, rates, kind: 'demo' }
  },
  history(snapshot, metal, period) {
    const days = periods[period]
    const points = 48
    const current = snapshot.rates[metal].usdPerOunce
    const drift = period === '24H' ? snapshot.rates[metal].change / 100 : Math.log(days + 1) * 0.012
    return Array.from({ length: points }, (_, index) => {
      const progress = index / (points - 1)
      const wave = (Math.sin(index * 0.56) + Math.cos(index * 1.55) * 0.5) * Math.sin(progress * Math.PI)
      return {
        timestamp: snapshot.timestamp - (1 - progress) * days * 86_400_000,
        usdPerOunce: current * (1 + (progress - 1) * drift + wave * (days === 1 ? 0.0014 : 0.005)),
      }
    })
  },
}

export const tickerRates = [
  { name: 'Gold 24K', metal: 'XAU', fineness: 1, unit: 'g' },
  { name: 'Gold 22K', metal: 'XAU', fineness: 22 / 24, unit: 'g' },
  { name: 'Silver', metal: 'XAG', fineness: 1, unit: 'g' },
  { name: 'Platinum', metal: 'XPT', fineness: 1, unit: 'g' },
  { name: 'Gold spot', metal: 'XAU', fineness: 1, unit: 'oz t' },
  { name: 'Silver spot', metal: 'XAG', fineness: 1, unit: 'oz t' },
] as const

export function breakdown(product: Product, country: Country, snapshot: MarketSnapshot) {
  const metal = { Gold: 'XAU', Silver: 'XAG', Platinum: 'XPT' }[product.metal] as MetalSymbol
  const reference = snapshot.rates[metal].usdPerOunce / ounce
  const value = reference * product.net * product.fineness
  const baseValue = baseline[metal] / ounce * product.net * product.fineness
  const quotedPrice = product.referencePrice + (value - baseValue)
  const price = Math.max(0, Math.round((quotedPrice + Number.EPSILON) * 100) / 100)
  const settingAdjustment = price - value - product.making - product.stoneValue
  const duties = price * country.duties
  const tax = (price + duties) * country.vat
  return { reference, value, price, settingAdjustment, duties, tax, total: price + duties + tax }
}

export function deliveryEstimate(subtotal: number, country: Country, delivery: 'standard' | 'priority') {
  const shipping = subtotal ? country.delivery + (delivery === 'priority' ? 18 : 0) : 0
  const duties = subtotal * country.duties
  const tax = (subtotal + duties) * country.vat
  return { shipping, duties, tax, total: subtotal + shipping + duties + tax }
}

const utcFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })
export function utcTime(timestamp: number) {
  return utcFormatter.format(timestamp) + ' UTC'
}
