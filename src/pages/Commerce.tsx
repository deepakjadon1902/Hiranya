import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, CreditCard, PackageCheck } from 'lucide-react'
import { useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { countries } from '../data'
import { lineKey, useShop } from '../shop'
import { currencyMinor, formatMinor, languageTags, shoppingLocale, type MarketSnapshot } from '../services'
import { useCommerce } from '../commerce'
import { checkoutQuote, orderCurrencyTotal, promotionValue, quoteChanged, quoteInCurrency } from '../commerceStore'
import { BagItem } from '../components/Layout'
import { Breadcrumb, Empty, PageIntro, ProductCard } from '../components/Common'
import { addressIssues, addressKeys, addressLines, exampleAddress, westernDigits, type Address } from '../addresses'
import { addressAutocomplete, addressFields, checkoutText, type CheckoutMessage, type CheckoutTranslator } from '../checkoutCopy'

export function Wishlist() {
  const { wishlist, products } = useShop()
  const pieces = products.filter(product => wishlist.includes(product.id))
  return <><PageIntro eyebrow="Your collection" title="Wishlist"><p>Keep the pieces you’d like to revisit.</p></PageIntro><section className="section-shell bag-shell">
    {pieces.length ? <div className="product-grid signature-grid">{pieces.map(product => <ProductCard key={product.id} product={product} />)}</div>
      : <Empty title="Your wishlist is empty">Save a favourite as you explore the collection.</Empty>}
  </section></>
}

export function Bag() {
  const { bag, saved, subtotal, money, country, market } = useShop()
  const { state } = useCommerce()
  const estimate = checkoutQuote(state, { lines: bag, country, delivery: 'standard', code: '', market })
  return <><PageIntro eyebrow="Your selection" title="Shopping bag" /><section className="section-shell bag-shell">
    {bag.length ? <div className="commerce-grid"><div className="bag-list">{bag.map(line => <BagItem line={line} key={lineKey(line)} />)}</div>
      <aside className="summary-card"><h2>Bag summary</h2><dl><div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div><dt>Estimated standard delivery</dt><dd>{money(estimate.shipping)}</dd></div></dl>
      <p>Shipping to {country.label}. Import duties and taxes are estimated at checkout.</p>{estimate.stockError ? <p className="field-error" role="alert">{estimate.stockError} Update your bag to continue.</p> : <Link className="button primary full" to="/checkout">Continue to checkout</Link>}<Link className="text-link" to="/jewellery">Continue shopping</Link></aside>
    </div> : <Empty title="Your bag is empty">Choose a piece from the Maison’s collections.</Empty>}
    {saved.length > 0 && <div className="saved-section"><h2>Saved for later</h2>{saved.map(line => <BagItem key={lineKey(line)} line={line} saved />)}</div>}
  </section></>
}

type CheckoutValues = Required<Address> & {
  name: string
  email: string
  phone: string
  delivery: 'standard' | 'priority'
}

function checkoutSchema(t: CheckoutTranslator) {
  return z.object({
    name: z.string().trim().min(1, t('nameError')),
    email: z.string().trim().pipe(z.email({
      pattern: /^[^\s@".]+(?:\.[^\s@".]+)*@[\p{L}\p{M}\p{N}]+(?:[\p{L}\p{M}\p{N}-]*[\p{L}\p{M}\p{N}]+)?(?:\.[\p{L}\p{M}\p{N}]+(?:[\p{L}\p{M}\p{N}-]*[\p{L}\p{M}\p{N}]+)?)+$/u,
      error: t('emailError'),
    })),
    phone: z.string().refine(value => /^\+[1-9]\d{5,14}$/.test(westernDigits(value).replace(/[\s().-]/g, '')), t('phoneError')),
    country: z.enum(countries.map(item => item.code)),
    address: z.string(), address2: z.string(), city: z.string(), region: z.string(), postal: z.string(),
    delivery: z.enum(['standard', 'priority']),
  }).superRefine((value, context) => {
    for (const [field, message] of addressIssues(value)) {
      context.addIssue({ code: 'custom', path: [field], message: t(message) })
    }
  })
}

const checkoutSteps = [
  { name: 'contact', title: 'contactTitle', fields: ['name', 'email', 'phone'] },
  { name: 'addressStep', title: 'addressTitle', fields: ['country', ...addressKeys] },
  { name: 'delivery', title: 'deliveryTitle', fields: ['delivery'] },
  { name: 'review', title: 'reviewTitle', fields: [] },
  { name: 'payment', title: 'payment', fields: [] },
] satisfies { name: CheckoutMessage; title: CheckoutMessage; fields: FieldPath<CheckoutValues>[] }[]

const examplePhone = '+44 7700 900123'

export function Checkout() {
  const { bag, country, preferences, setPreferences, profile, addresses, clearBag, market } = useShop()
  const { state, submitOrder } = useCommerce()
  const [step, setStep] = useState(0)
  const [code, setCode] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [codeError, setCodeError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [paymentMarket, setPaymentMarket] = useState<MarketSnapshot | null>(null)
  const submitted = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const navigate = useNavigate()
  const language = preferences.language
  const t = checkoutText(language)
  const direction = language === 'العربية' ? 'rtl' : 'ltr'
  const { register, watch, setValue, clearErrors, trigger, getValues, formState: { errors } } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema(t)),
    defaultValues: { name: profile?.name ?? '', email: profile?.email ?? '', phone: '', country: country.code, address: '', address2: '', city: '', region: '', postal: '', delivery: 'standard' },
  })
  const fillAddress = useCallback((values: Address) => {
    for (const key of addressKeys) setValue(key, values[key] ?? '')
    clearErrors(addressKeys.slice())
  }, [clearErrors, setValue])

  const updateDestination = useCallback((code: CheckoutValues['country'], saved?: Address) => {
    const previous = getValues('country')
    const example = exampleAddress(previous)
    const hasExample = addressKeys.every(key => getValues(key) === example[key])
    setValue('country', code)
    clearErrors(['country', 'region', 'postal'])
    if (saved) fillAddress(saved)
    else if (hasExample) fillAddress(exampleAddress(code))
    else if (code !== previous) {
      setValue('region', '')
      setValue('postal', '')
    }
  }, [clearErrors, fillAddress, getValues, setValue])

  useEffect(() => {
    if (country.code === getValues('country')) return
    updateDestination(country.code)
    if (step > 1) {
      setStep(1)
      setPaymentMarket(null)
      setSubmitError('')
      requestAnimationFrame(() => heading.current?.focus())
    }
  }, [country.code, getValues, step, updateDestination])

  const destination = countries.find(item => item.code === watch('country')) ?? country
  const delivery = watch('delivery')
  const currency = preferences.currency
  const locale = shoppingLocale(destination.code, language)
  const regionNames = new Intl.DisplayNames([languageTags[language]], { type: 'region' })
  const countryLabel = (item: typeof destination) => language === 'English' ? item.label : regionNames.of(item.code) ?? item.label
  const numbers = new Intl.NumberFormat(locale)
  const dayRange = (range: string) => range.split('–').map(day => numbers.format(Number(day))).join('–')
  const quoteRequest = { lines: bag, country: destination, delivery, code, market: paymentMarket ?? market }
  const estimate = checkoutQuote(state, quoteRequest)
  const quote = quoteInCurrency(estimate, currency)
  const format = (minor: number) => formatMinor(minor, currency, locale)
  const offerError = codeError || estimate.promotionError
  if (!bag.length) {
    return <div className="section-shell" lang={languageTags[language]} dir={direction}><Empty title={t('emptyBag')} to="/bag" action={t('viewBag')}>{t('startCheckout')}</Empty></div>
  }

  function go(index: number) {
    setStep(index)
    setPaymentMarket(index === 4 ? market : null)
    setSubmitError('')
    requestAnimationFrame(() => heading.current?.focus())
  }

  async function next() {
    if (submitted.current) return
    if (step < 4) {
      const fields = checkoutSteps[step].fields
      if (!fields.length || await trigger(fields, { shouldFocus: true })) go(step + 1)
      return
    }
    if (!await trigger()) {
      const invalidStep = !await trigger(checkoutSteps[0].fields) ? 0 : 1
      go(invalidStep)
      return
    }
    if (submitted.current) return
    submitted.current = true
    const placed = submitOrder({ ...quoteRequest, currency, expectedQuote: quote, customer: { name: getValues('name').trim(), email: getValues('email').trim().toLowerCase() } })
    if (!placed.ok) { submitted.current = false; setSubmitError(placed.error); return }
    clearBag()
    navigate(`/order-confirmation/${placed.value.id}`, { replace: true })
  }

  function field(name: Exclude<FieldPath<CheckoutValues>, 'country' | 'delivery'>, label: string, options: { type?: string; autoComplete: string; hint?: string; numeric?: boolean } ) {
    const id = `checkout-${name}`
    const error = errors[name]?.message
    const description = [options.hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ') || undefined
    return <div className="field" key={name}>
      <label htmlFor={id}>{label}</label>
      <input type={options.type ?? 'text'} id={id} autoComplete={options.autoComplete} inputMode={options.numeric ? 'numeric' : undefined}
        dir={['email', 'phone', 'postal'].includes(name) ? 'ltr' : 'auto'} {...register(name)} aria-required={name !== 'address2'}
        aria-invalid={Boolean(error)} aria-describedby={description} />
      {options.hint && <span className="small" id={id + '-hint'}>{options.hint}</span>}
      {error && <span className="field-error" id={id + '-error'}>{error}</span>}
    </div>
  }

  function changeCountry(code: CheckoutValues['country'], saved?: Address) {
    const target = countries.find(item => item.code === code)
    if (!target) return
    updateDestination(code, saved)
    if (target.code !== preferences.country) setPreferences({ ...preferences, country: target.code, currency: target.currency })
  }

  function deliveryLabel(method: CheckoutValues['delivery']) {
    return <><bdi>{dayRange(method === 'priority' ? '2–4' : destination.days)}</bdi> {t('days')}</>
  }

  return <div className="international-commerce" lang={languageTags[language]} dir={direction}>
    <div className="section-shell"><Breadcrumb home={t('home')} label={t('breadcrumb')} items={[{ label: t('bag'), to: '/bag' }, { label: t('checkout') }]} /></div>
    <PageIntro eyebrow={t('demo')} title={t('title')}><p>{t('intro')}</p></PageIntro>
    <section className="section-shell checkout-shell">
      <ol className="checkout-steps">{checkoutSteps.map((item, index) => <li key={item.name}><button type="button" disabled={index > step} aria-current={index === step ? 'step' : undefined} onClick={() => go(index)}><span aria-hidden="true">{index < step ? <Check size={15} /> : numbers.format(index + 1)}</span>{t(item.name)}</button></li>)}</ol>
      <div className="commerce-grid">
        <form className="checkout-panel" onSubmit={event => { event.preventDefault(); void next() }} noValidate>
          <h2 ref={heading} tabIndex={-1}>{t(checkoutSteps[step].title)}</h2>
          {step === 0 && <div className="field-stack">
            <button className="text-link fill-demo" type="button" onClick={() => {
              setValue('name', 'Alex Morgan'); setValue('email', 'alex@example.com'); setValue('phone', examplePhone)
              clearErrors(['name', 'email', 'phone'])
              fillAddress(exampleAddress(destination.code))
            }}>{t('example')}</button>
            {field('name', t('name'), { autoComplete: 'name' })}
            {field('email', t('email'), { type: 'email', autoComplete: 'email' })}
            {field('phone', t('phone'), { type: 'tel', autoComplete: 'tel', hint: t('phoneHint') })}
          </div>}
          {step === 1 && <div className="field-stack">
            {addresses.length > 0 && <div className="field"><label htmlFor="saved-address-picker">{t('saved')}</label><select id="saved-address-picker" defaultValue="" onChange={event => {
              if (!event.target.value) return
              const saved = addresses[Number(event.target.value)]
              changeCountry(saved.country, saved)
            }}><option value="">{t('different')}</option>{addresses.map((address, index) => <option key={index} value={index}>{addressLines(address).join(' · ')}</option>)}</select></div>}
            <div className="field"><label htmlFor="checkout-country">{t('country')}</label>
              <select id="checkout-country" autoComplete="country" {...register('country')} value={destination.code} onChange={event => changeCountry(event.target.value as CheckoutValues['country'])}>
                {countries.map(item => <option key={item.code} value={item.code}>{countryLabel(item)}</option>)}
              </select>
            </div>
            {addressFields(destination.code).map(({ name, label, hint, numeric }) => field(name, t(label), {
              autoComplete: addressAutocomplete[name], hint: hint && `${t('postalHint')} · ${hint}`, numeric,
            }))}
          </div>}
          {step === 2 && <fieldset className="radio-stack"><legend className="sr-only">{t('deliveryTitle')}</legend>
            {(['standard', 'priority'] as const).map(method => <label key={method}><input type="radio" value={method} {...register('delivery')} />
              <span><strong>{t(method)}</strong><small>{deliveryLabel(method)}</small></span>
              <b>{format(currencyMinor(checkoutQuote(state, { ...quoteRequest, delivery: method }).shipping, currency))}</b>
            </label>)}
          </fieldset>}
          {step === 3 && <div className="checkout-review">
            <div><h3>{t('contact')}</h3><p><bdi>{getValues('name')}</bdi> · <bdi>{getValues('email')}</bdi></p><p><bdi dir="ltr">{getValues('phone')}</bdi></p><button className="text-link" type="button" onClick={() => go(0)}>{t('editContact')}</button></div>
            <div><h3>{t('addressTitle')}</h3>{addressLines(getValues()).map((line, index) => <p key={index} dir="auto">{line}</p>)}<p>{countryLabel(destination)}</p><button className="text-link" type="button" onClick={() => go(1)}>{t('editAddress')}</button></div>
            <div><h3>{t(delivery)}</h3><p>{deliveryLabel(delivery)}</p><button className="text-link" type="button" onClick={() => go(2)}>{t('editDelivery')}</button></div>
          </div>}
          {step === 4 && <div className="payment-preview"><CreditCard size={28} strokeWidth={1.4} /><h3>{t('simulatedCard')}</h3><p>{t('paymentNote')}</p><div className="mock-card">{t('demoCard')} <bdi dir="ltr">•••• 4242</bdi></div></div>}
          {(submitError || estimate.stockError) && <p className="field-error" role="alert">
            {language === 'English' ? estimate.stockError || submitError : t(estimate.stockError ? 'reviewBag' : submitError === quoteChanged ? 'quoteChanged' : 'retry')}{' '}
            {estimate.stockError && <Link className="text-link" to="/bag">{t('editBag')}</Link>}
          </p>}
          <div className="checkout-actions">{step > 0 && <button className="button outline" type="button" onClick={() => go(step - 1)}>{t('back')}</button>}<button className="button primary" type="submit" disabled={Boolean(estimate.stockError || (step === 4 && estimate.promotionError))}>{t(step === 4 ? 'place' : 'next')}</button></div>
        </form>
        <aside className="summary-card">
          <h2>{t('estimate')}</h2><p className="small">{t('simulatedPrices').replace('{country}', countryLabel(destination))}</p>
          <dl>{estimate.items.map((line, index) => <div key={lineKey(line)}><dt><bdi>{line.name}</bdi> × {numbers.format(line.quantity)}</dt><dd>{format(quote.lines[index])}</dd></div>)}</dl>
          <form className="checkout-offer field" onSubmit={event => {
            event.preventDefault()
            const candidate = codeInput.trim().toUpperCase()
            const offer = promotionValue(state.promotions, candidate, estimate.subtotal)
            if (!offer.ok) { setCodeError(offer.error); return }
            setCode(candidate); setCodeError(''); setSubmitError('')
          }}>
            <label htmlFor="offer-code">{t('offer')}</label>
            <div><input id="offer-code" dir="ltr" value={codeInput} onChange={event => { setCodeInput(event.target.value); setCodeError('') }} placeholder="HIRANYA10" maxLength={24} aria-invalid={Boolean(codeError)} aria-describedby={offerError ? 'offer-error' : undefined} /><button className="button outline" type="submit">{t('apply')}</button></div>
            {offerError && <p className="field-error" id="offer-error" role="alert">{language === 'English' ? offerError : t('offerError')}</p>}
            {code && <p><span role="status"><bdi>{code}</bdi> {t(estimate.promotionError ? 'attention' : 'applied')}</span> <button className="text-link" type="button" onClick={() => { setCode(''); setCodeInput(''); setCodeError(''); setSubmitError('') }}>{t('remove')}</button></p>}
          </form>
          <dl>
            <div><dt>{t('subtotal')}</dt><dd>{format(quote.subtotal)}</dd></div>
            {quote.discount > 0 && <div><dt>{t('discount')}</dt><dd>{format(-quote.discount)}</dd></div>}
            <div><dt>{t('delivery')}</dt><dd>{format(quote.shipping)}</dd></div>
            <div><dt>{t('duties')}</dt><dd>{format(quote.duties)}</dd></div>
            <div><dt>{t('tax')}</dt><dd>{format(quote.tax)}</dd></div>
            <div className="estimate-total"><dt>{t('total')}</dt><dd>{format(quote.total)}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  </div>
}

export function Confirmation() {
  const { order: id } = useParams()
  const { orders, preferences } = useShop()
  const order = orders.find(item => item.id === id)
  const language = preferences.language
  const t = checkoutText(language)
  const region = { lang: languageTags[language], dir: language === 'العربية' ? 'rtl' : 'ltr' }
  if (!order) return <div className="section-shell" {...region}><Empty title={t('missing')} to="/account/orders" action={t('viewOrders')}>{t('missingNote')}</Empty></div>
  const locale = shoppingLocale(order.country, language)
  const destination = language === 'English'
    ? countries.find(item => item.code === order.country)?.label
    : new Intl.DisplayNames([region.lang], { type: 'region' }).of(order.country)
  return <section className="section-shell confirmation international-commerce" {...region}>
    <PackageCheck size={42} strokeWidth={1.1} /><p className="eyebrow">{t('complete')}</p><h1>{t('thankYou')}</h1>
    <p>{t('recorded')}</p><dl className="spec-list">
      <div><dt>{t('reference')}</dt><dd><bdi>{order.id}</bdi></dd></div>
      <div><dt>{t('selection')}</dt><dd>{new Intl.NumberFormat(locale).format(order.count)}</dd></div>
      <div><dt>{t('deliveryPreview')}</dt><dd>{order.delivery === 'Priority delivery' ? t('priority') : order.delivery === 'Standard delivery' ? t('standard') : order.delivery} · {destination}</dd></div>
      <div><dt>{t('estimate')}</dt><dd>{orderCurrencyTotal(order, locale)}</dd></div>
      <div><dt>{t('status')}</dt><dd>{t(order.status)}</dd></div>
      {order.tracking && <div><dt>{t('tracking')}</dt><dd><bdi>{order.tracking}</bdi></dd></div>}
    </dl><div className="confirmation-actions"><Link to="/account/orders" className="button outline">{t('viewOrders')}</Link><Link to="/collections" className="button primary">{t('collections')}</Link></div>
  </section>
}
