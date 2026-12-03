import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  adjustStock, initialCommerce, placeOrder, saveListing, savePromotion, storageKey, transitionOrder,
  type Activity, type CheckoutRequest, type ClientRequest, type CommerceState, type DemoOrder, type Listing,
  type OrderStatus, type Promotion, type Result, type Settings, type ShopOrder,
} from './commerceStore'
import { currencies } from './data'

function readCommerce(): CommerceState | null {
  try {
    const raw = localStorage.getItem(storageKey)
    const value = raw && JSON.parse(raw) as CommerceState
    if (value && value.catalogue && Array.isArray(value.orders) && value.settings && Array.isArray(value.activity)) return value
  } catch { /* Browsing also works with storage disabled. */ }
  return null
}

function loadCommerce() {
  const stored = readCommerce()
  if (stored) return stored
  try {
    const legacy = JSON.parse(localStorage.getItem('aurele.orders') ?? '[]') as DemoOrder[]
    return initialCommerce(Array.isArray(legacy) ? legacy : [])
  } catch { return initialCommerce() }
}

function browserSession() {
  const id = crypto.randomUUID()
  try {
    const existing = sessionStorage.getItem('hiranya.session')
    if (existing) return existing
    sessionStorage.setItem('hiranya.session', id)
  } catch { /* Use an in-memory session identifier. */ }
  return id
}

type Commerce = {
  state: CommerceState
  submitOrder: (request: Omit<CheckoutRequest, 'session'>) => Result<ShopOrder>
  updateListing: (listing: Listing, existingId?: string) => Result<void>
  moveStock: (id: string, delta: number, reason: string) => Result<void>
  updateOrder: (id: string, status: OrderStatus, tracking?: string, note?: string) => Result<void>
  updatePromotion: (promotion: Promotion, edit?: boolean) => Result<void>
  updateSettings: (settings: Settings) => Result<void>
  recordRequest: (values: Pick<ClientRequest, 'name' | 'contact' | 'kind' | 'summary'>) => Result<ClientRequest>
  updateRequest: (id: string, status: ClientRequest['status']) => Result<void>
  track: (kind: Activity['kind'], product?: string) => void
}
const CommerceContext = createContext<Commerce | null>(null)

export function CommerceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(loadCommerce)
  const [session] = useState(browserSession)
  const stateRef = useRef(state)

  useEffect(() => {
    function receive(event: StorageEvent) {
      if (event.key !== storageKey) return
      const updated = readCommerce()
      if (!updated) return
      stateRef.current = updated
      setState(updated)
    }
    window.addEventListener('storage', receive)
    return () => window.removeEventListener('storage', receive)
  }, [])

  const commit = useCallback(<T,>(plan: (current: CommerceState) => Result<{ state: CommerceState; value: T }>): Result<T> => {
    const current = readCommerce() ?? stateRef.current
    const change = plan(current)
    if (!change.ok) return change
    const updated = change.value.state
    if (updated !== current) {
      try { localStorage.setItem(storageKey, JSON.stringify(updated)) } catch {
        return { ok: false, error: 'Browser storage could not save this change. Free up space or enable storage and try again.' }
      }
      stateRef.current = updated
      setState(updated)
    }
    return { ok: true, value: change.value.value }
  }, [])

  const track = useCallback<Commerce['track']>((kind, product) => {
    const date = new Date().toISOString()
    const id = kind === 'visit' || kind === 'checkout' ? `${session}:${kind}`
      : kind === 'view' ? `${session}:${kind}:${product}` : crypto.randomUUID()
    commit(current => {
      const state = current.activity.some(item => item.id === id) ? current
        : { ...current, activity: [{ id, session, date, kind, product }, ...current.activity].slice(0, 3000) }
      return { ok: true, value: { state, value: undefined } }
    })
  }, [commit, session])

  const value = useMemo<Commerce>(() => {
    function change(action: (current: CommerceState) => Result<CommerceState>) {
      return commit(current => {
        const updated = action(current)
        return updated.ok ? { ok: true, value: { state: updated.value, value: undefined } } : updated
      })
    }
    return {
      state, track,
      submitOrder(request) {
        return commit(current => {
          const placed = placeOrder(current, { ...request, session })
          return placed.ok ? { ok: true, value: { state: placed.value.state, value: placed.value.order } } : placed
        })
      },
      updateListing: (listing, id) => change(current => saveListing(current, listing, id)),
      moveStock: (id, delta, reason) => change(current => adjustStock(current, id, delta, reason)),
      updateOrder: (id, status, tracking, note) => change(current => transitionOrder(current, id, status, tracking, note)),
      updatePromotion: (promotion, edit = false) => change(current => {
        if (!edit && current.promotions.some(item => item.code === promotion.code)) return { ok: false, error: 'That offer code already exists.' }
        return savePromotion(current, promotion)
      }),
      updateSettings: settings => change(current => {
        const { orderPrefix, freeShippingFrom, currency } = settings
        if (!/^[A-Z]{2,5}$/.test(orderPrefix) || !Number.isFinite(freeShippingFrom) || freeShippingFrom < 0 || !Object.hasOwn(currencies, currency)) {
          return { ok: false, error: 'Use a 2–5 letter order prefix, a valid currency and a nonnegative shipping threshold.' }
        }
        return { ok: true, value: { ...current, settings } }
      }),
      recordRequest(values) {
        return commit(current => {
          const existing = values.kind === 'Newsletter' && current.requests.find(item => item.kind === values.kind && item.contact === values.contact)
          if (existing) return { ok: true, value: { state: current, value: existing } }
          const entry: ClientRequest = { ...values, id: `REQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, date: new Date().toISOString(), status: 'open' }
          return { ok: true, value: { state: { ...current, requests: [entry, ...current.requests] }, value: entry } }
        })
      },
      updateRequest: (id, status) => change(current => ({ ok: true, value: {
        ...current, requests: current.requests.map(item => item.id === id ? { ...item, status } : item),
      } })),
    }
  }, [commit, session, state, track])

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>
}

export function useCommerce() {
  const value = useContext(CommerceContext)
  if (!value) throw new Error('CommerceProvider is required')
  return value
}
