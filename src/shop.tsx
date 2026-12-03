import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { countries, type Country, type CountryCode, type Currency, type Language, type Product } from './data'
import { formatMoney, marketData, type MarketSnapshot } from './services'
import { useCommerce } from './commerce'
import { productPrice, validateBag, type BagLine, type Listing, type ShopOrder } from './commerceStore'
import type { Address } from './addresses'

export type { BagLine } from './commerceStore'

export type Preferences = { country: CountryCode; currency: Currency; language: Language }
export type Profile = { name: string; email: string }
export type Panel = 'bag' | 'search' | 'region' | 'menu' | null
export const lineKey = (line: BagLine) => JSON.stringify([line.id, line.size, line.color])
export const initialPreferences: Preferences = { country: 'IN', currency: 'INR', language: 'English' }

function useStored<T,>(key: string, initial: T) {
  const [value, set] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(`aurele.${key}`)
      return saved ? JSON.parse(saved) as T : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(`aurele.${key}`, JSON.stringify(value)) } catch { /* Keep the session usable in private storage modes. */ }
  }, [key, value])
  return [value, set] as const
}

type Shop = {
  preferences: Preferences; setPreferences: (value: Preferences) => void; country: Country;
  money: (usd: number, digits?: number, code?: boolean) => string; price: (product: Product) => number; market: MarketSnapshot;
  products: Product[]; findProduct: (id: string) => Product | undefined; listing: (id: string) => Listing | undefined;
  wishlist: string[]; toggleWish: (product: Product) => void;
  bag: BagLine[]; saved: BagLine[]; count: number; subtotal: number;
  add: (line: BagLine, show?: boolean) => boolean; update: (line: BagLine, quantity: number) => void;
  save: (line: BagLine) => void; restore: (line: BagLine) => void; removeSaved: (line: BagLine) => void;
  profile: Profile | null; setProfile: (profile: Profile | null) => void;
  orders: ShopOrder[]; clearBag: () => void;
  addresses: Address[]; addAddress: (address: Address) => void; removeAddress: (address: Address) => void;
  panel: Panel; setPanel: (panel: Panel) => void; quick: Product | null; setQuick: (product: Product | null) => void;
  notice: { message: string; id: number } | null; notify: (message: string) => void;
}
const ShopContext = createContext<Shop | null>(null)

export function ShopProvider({ children }: { children: ReactNode }) {
  const { state, track } = useCommerce()
  const { catalogue } = state
  const [preferences, setPreferences] = useStored('preferences', initialPreferences)
  const [wishlist, setWishlist] = useStored<string[]>('wishlist', [])
  const [bag, setBag] = useStored<BagLine[]>('bag', [])
  const [saved, setSaved] = useStored<BagLine[]>('saved', [])
  const [profile, setProfile] = useStored<Profile | null>('profile', null)
  const [addresses, setAddresses] = useStored<Address[]>('addresses', [])
  const [panel, setPanel] = useState<Panel>(null)
  const [quick, setQuick] = useState<Product | null>(null)
  const [notice, setNotice] = useState<Shop['notice']>(null)
  const [market, setMarket] = useState(() => marketData.snapshot())
  const country = countries.find(item => item.code === preferences.country) ?? countries[0]
  const money = useCallback((usd: number, digits = 0, code = false) => formatMoney(usd, preferences.currency, digits, code, country), [country, preferences.currency])
  const price = useCallback((product: Product) => productPrice(product, country, market), [country, market])
  const listing = useCallback((id: string) => Object.hasOwn(catalogue, id) ? catalogue[id] : undefined, [catalogue])
  const findProduct = useCallback((id: string) => listing(id)?.product, [listing])
  const products = useMemo(() => Object.values(catalogue).filter(item => item.status === 'active').map(item => item.product), [catalogue])
  const orders = useMemo(() => state.orders.filter(order => order.source === 'browser'), [state.orders])
  const count = bag.reduce((total, line) => total + line.quantity, 0)
  const subtotal = bag.reduce((total, line) => {
    const product = findProduct(line.id)
    return product ? total + price(product) * line.quantity : total
  }, 0)
  const notify = useCallback((message: string) => setNotice({ message, id: Date.now() }), [])

  useEffect(() => {
    const timer = window.setInterval(() => setMarket(marketData.snapshot()), marketData.refreshInterval)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 3600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const value = useMemo<Shop>(() => {
    function add(line: BagLine, show = true) {
      const next = bag.some(item => lineKey(item) === lineKey(line))
        ? bag.map(item => lineKey(item) === lineKey(line) ? { ...item, quantity: item.quantity + line.quantity } : item)
        : [...bag, line]
      const issue = validateBag(catalogue, next.filter(item => item.id === line.id))
      if (issue) { notify(issue); return false }
      setBag(next)
      setQuick(null)
      if (show) setPanel('bag')
      track('bag', line.id)
      notify('Added to your bag')
      return true
    }
    return {
      preferences, setPreferences, country, money, price, market, wishlist, products, findProduct, listing,
      toggleWish(product) {
        const exists = wishlist.includes(product.id)
        setWishlist(current => exists ? current.filter(id => id !== product.id) : [...current, product.id])
        if (!exists) track('wishlist', product.id)
        notify(exists ? 'Removed from your wishlist' : 'Saved to your wishlist')
      },
      bag, saved, count, subtotal, add,
      update(line, quantity) {
        const next = quantity < 1 ? bag.filter(item => lineKey(item) !== lineKey(line))
          : bag.map(item => lineKey(item) === lineKey(line) ? { ...item, quantity } : item)
        const issue = quantity > line.quantity ? validateBag(catalogue, next.filter(item => item.id === line.id)) : ''
        if (issue) { notify(issue); return }
        setBag(next)
      },
      save(line) {
        setSaved(current => [...current.filter(item => lineKey(item) !== lineKey(line)), line])
        setBag(current => current.filter(item => lineKey(item) !== lineKey(line)))
        notify('Saved for later')
      },
      restore(line) {
        if (add(line, false)) setSaved(current => current.filter(item => lineKey(item) !== lineKey(line)))
      },
      removeSaved(line) { setSaved(current => current.filter(item => lineKey(item) !== lineKey(line))) },
      profile, setProfile, orders,
      clearBag() { setBag([]) },
      addresses,
      addAddress(address) {
        setAddresses(current => [address, ...current.filter(item => JSON.stringify(item) !== JSON.stringify(address))])
      },
      removeAddress(address) { setAddresses(current => current.filter(item => JSON.stringify(item) !== JSON.stringify(address))) },
      panel, setPanel, quick, setQuick, notice, notify,
    }
  }, [preferences, setPreferences, country, money, price, market, wishlist, setWishlist, products, findProduct, listing, catalogue, track, bag, saved, count, subtotal, setBag, setSaved, profile, setProfile, orders, addresses, setAddresses, panel, quick, notice, notify])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const shop = useContext(ShopContext)
  if (!shop) throw new Error('ShopProvider is required')
  return shop
}
