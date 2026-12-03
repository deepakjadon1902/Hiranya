import type { CountryCode } from './data'

export type Address = {
  country: CountryCode
  address: string
  address2?: string
  city: string
  region: string
  postal: string
}

type Region = 'state' | 'province' | 'emirate' | 'prefecture'
type Postal = 'postal' | 'zip' | 'postcode' | 'pin'
type AddressRule = {
  region?: Region
  city?: 'district'
  postal?: { label: Postal; pattern: RegExp; example: string; numeric?: boolean }
}

const numeric = (length: number, example: string, label: Postal = 'postal') =>
  ({ label, pattern: new RegExp(`^\\d{${length}}$`), example, numeric: true })

export const addressRules: Record<CountryCode, AddressRule> = {
  IN: { region: 'state', postal: numeric(6, '110001', 'pin') },
  US: { region: 'state', postal: { label: 'zip', pattern: /^\d{5}(?:-?\d{4})?$/, example: '10001', numeric: true } },
  GB: { postal: { label: 'postcode', pattern: /^(?:[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}|BFPO\s*\d{1,4})$/i, example: 'SW1A 1AA' } },
  AE: { region: 'emirate' },
  FR: { postal: numeric(5, '75001') },
  DE: { postal: numeric(5, '10115') },
  CH: { postal: numeric(4, '8001') },
  SG: { postal: numeric(6, '018956') },
  CA: { region: 'province', postal: { label: 'postal', pattern: /^[A-Z]\d[A-Z]\s*\d[A-Z]\d$/i, example: 'M5V 2T6' } },
  AU: { region: 'state', postal: numeric(4, '2000', 'postcode') },
  SA: { postal: numeric(5, '12211') },
  JP: { region: 'prefecture', postal: { label: 'postal', pattern: /^\d{3}-?\d{4}$/, example: '100-0001', numeric: true } },
  HK: { city: 'district' },
}

const sampleCities: Record<CountryCode, [city: string, region?: string]> = {
  IN: ['New Delhi', 'Delhi'], US: ['New York', 'NY'], GB: ['London'], AE: ['Dubai', 'Dubai'],
  FR: ['Paris'], DE: ['Berlin'], CH: ['Zürich'], SG: ['Singapore'], CA: ['Toronto', 'ON'],
  AU: ['Sydney', 'NSW'], SA: ['الرياض'], JP: ['千代田区', '東京都'], HK: ['Central'],
}

export const addressKeys = ['address', 'address2', 'city', 'region', 'postal'] as const
export type AddressKey = (typeof addressKeys)[number]

export function exampleAddress(country: CountryCode) {
  const [city, region = ''] = sampleCities[country]
  return { country, address: '12 Atelier Lane', address2: '', city, region, postal: addressRules[country].postal?.example ?? '' }
}

export function westernDigits(value: string) {
  return value.normalize('NFKC')
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[०-९]/g, digit => String('०१२३४५६७८९'.indexOf(digit)))
}

export function normalizeAddress(address: Address): Address {
  const { country } = address
  const rule = addressRules[country]
  const postal = rule.postal ? westernDigits(address.postal.trim()).toUpperCase().replace(/[\u2010-\u2013]/g, '-') : ''
  return {
    country,
    address: address.address.trim(), address2: address.address2?.trim() || undefined,
    city: address.city.trim(), region: rule.region ? address.region.trim() : '', postal,
  }
}

export function addressLines(address: Address) {
  const { country, city, region, postal, address: street, address2 } = normalizeAddress(address)
  const lower = [street, address2]
  const locality = [city, region].filter(Boolean).join(', ')
  const last = ['FR', 'DE', 'CH'].includes(country) ? [postal, locality] : [locality, postal]
  if (country === 'JP') return [postal, [region, city].filter(Boolean).join(' '), ...lower].filter(Boolean)
  return [...lower, last.filter(Boolean).join(' ')].filter(Boolean)
}

export function addressIssues(value: Address): [AddressKey, 'required' | 'postalInvalid'][] {
  const address = normalizeAddress(value)
  const rule = addressRules[address.country]
  const issues: ReturnType<typeof addressIssues> = []
  if (!address.address) issues.push(['address', 'required'])
  if (!address.city) issues.push(['city', 'required'])
  if (rule.region && !address.region) issues.push(['region', 'required'])
  if (rule.postal) {
    if (!address.postal) issues.push(['postal', 'required'])
    else if (!rule.postal.pattern.test(address.postal)) issues.push(['postal', 'postalInvalid'])
  }
  return issues
}
