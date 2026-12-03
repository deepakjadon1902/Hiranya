export const currencies = {
  USD: 1, EUR: 0.92, GBP: 0.79, INR: 84.1, AED: 3.6725, CHF: 0.89,
  SGD: 1.34, CAD: 1.39, AUD: 1.54, SAR: 3.75, JPY: 151.4, HKD: 7.8,
} as const

export type Currency = keyof typeof currencies
export const countries = [
  { code: 'IN', label: 'India', currency: 'INR', phone: '+91', days: '5–7', vat: 0.03, duties: 0.05, delivery: 22 },
  { code: 'US', label: 'United States', currency: 'USD', phone: '+1', days: '3–5', vat: 0.07, duties: 0.02, delivery: 18 },
  { code: 'GB', label: 'United Kingdom', currency: 'GBP', phone: '+44', days: '4–6', vat: 0.20, duties: 0.025, delivery: 20 },
  { code: 'AE', label: 'United Arab Emirates', currency: 'AED', phone: '+971', days: '4–6', vat: 0.05, duties: 0.05, delivery: 19 },
  { code: 'FR', label: 'France', currency: 'EUR', phone: '+33', days: '4–6', vat: 0.20, duties: 0.025, delivery: 20 },
  { code: 'DE', label: 'Germany', currency: 'EUR', phone: '+49', days: '4–6', vat: 0.19, duties: 0.025, delivery: 20 },
  { code: 'CH', label: 'Switzerland', currency: 'CHF', phone: '+41', days: '5–7', vat: 0.081, duties: 0.02, delivery: 21 },
  { code: 'SG', label: 'Singapore', currency: 'SGD', phone: '+65', days: '5–7', vat: 0.09, duties: 0.01, delivery: 22 },
  { code: 'CA', label: 'Canada', currency: 'CAD', phone: '+1', days: '4–6', vat: 0.12, duties: 0.02, delivery: 20 },
  { code: 'AU', label: 'Australia', currency: 'AUD', phone: '+61', days: '6–8', vat: 0.10, duties: 0.03, delivery: 25 },
  { code: 'SA', label: 'Saudi Arabia', currency: 'SAR', phone: '+966', days: '5–7', vat: 0.15, duties: 0.05, delivery: 22 },
  { code: 'JP', label: 'Japan', currency: 'JPY', phone: '+81', days: '5–7', vat: 0.10, duties: 0.035, delivery: 24 },
  { code: 'HK', label: 'Hong Kong', currency: 'HKD', phone: '+852', days: '4–6', vat: 0, duties: 0, delivery: 22 },
] as const
export type Country = (typeof countries)[number]
export type CountryCode = Country['code']
export const languages = ['English', 'Français', 'Deutsch', 'العربية', 'हिन्दी'] as const
export type Language = (typeof languages)[number]

export const collections = [
  { slug: 'gold', title: 'The Gold Collection', description: 'Sweeping collars, sculpted cuffs and softly rounded gold.', image: 'collection-gold.webp', alt: 'Sculptural gold collar on warm limestone' },
  { slug: 'diamonds', title: 'The Diamond Edit', description: 'Open settings and fine bands that let each stone catch the light.', image: 'collection-diamonds.webp', alt: 'Solitaire diamond ring on dark velvet' },
  { slug: 'silver', title: 'Silver Essentials', description: 'Polished sterling silver shaped into clean, fluid curves.', image: 'collection-silver.webp', alt: 'Polished silver jewellery on pale stone' },
  { slug: 'bridal', title: 'Bridal Elegance', description: 'Solitaire rings and delicate diamonds for the years ahead.', image: 'collection-bridal.webp', alt: 'Bride wearing fine diamond jewellery' },
  { slug: 'everyday', title: 'Everyday Luxury', description: 'Fine chains, studs and bands to wear on repeat.', image: 'collection-everyday.webp', alt: 'A hand wearing fine gold rings' },
  { slug: 'signature', title: 'Signature Creations', description: 'The Maison’s boldest silhouettes, from gold collars to emeralds.', image: 'collection-signature.webp', alt: 'Emerald cocktail ring on dark stone' },
] as const
export type Collection = (typeof collections)[number]['slug']
export type Metal = 'Gold' | 'Silver' | 'Platinum'
export type Category = 'Necklaces' | 'Rings' | 'Bracelets' | 'Earrings' | 'Precious metal'
export type Diamond = { type: 'Natural' | 'Lab-grown'; carat: number; cut: string; colour: string; clarity: string; report: string }
export type Product = {
  id: string; name: string; sku: string; metal: Metal; purity: string; fineness: number; category: Category;
  net: number; gross: number; making: number; stoneValue: number; referencePrice: number; stone?: string;
  diamond?: Diamond; collections: Collection[]; colors: string[]; sizes: string[]; image: string;
  description: string; availability: 'Available' | 'Made to order'; new?: boolean; men?: boolean;
}

export const products: Product[] = [
  { id: 'solstice-collar', sku: 'MA-GN-001', name: 'Solstice Collar', metal: 'Gold', purity: '22K', fineness: 22 / 24, category: 'Necklaces', net: 23.8, gross: 23.8, making: 860, stoneValue: 0, referencePrice: 3190, collections: ['gold', 'signature'], colors: ['Yellow gold'], sizes: ['38 cm', '42 cm', '46 cm'], image: 'solstice.webp', description: 'A sweeping, seamless collar with a rounded profile that catches light along its entire curve. The polished surface sits softly against the collarbone.', availability: 'Available', new: true },
  { id: 'etoile-solitaire', sku: 'MA-DR-002', name: 'Étoile Solitaire', metal: 'Platinum', purity: '950', fineness: 0.95, category: 'Rings', net: 4.8, gross: 5.04, making: 870, stoneValue: 3550, referencePrice: 4650, diamond: { type: 'Natural', carat: 1.2, cut: 'Oval brilliant', colour: 'F', clarity: 'VS1', report: 'Illustrative diamond grading report' }, collections: ['diamonds', 'bridal', 'signature'], colors: ['Platinum'], sizes: ['EU 49', 'EU 51', 'EU 53', 'EU 55', 'EU 57'], image: 'etoile.webp', description: 'An oval brilliant diamond rises above a slender, polished platinum band. The open setting brings light in from the sides and reveals the stone’s profile.', availability: 'Available' },
  { id: 'lune-sculptural-hoops', sku: 'MA-SE-003', name: 'Lune Sculptural Hoops', metal: 'Silver', purity: '925', fineness: 0.925, category: 'Earrings', net: 12.4, gross: 12.4, making: 240, stoneValue: 0, referencePrice: 290, collections: ['silver', 'everyday'], colors: ['Sterling silver'], sizes: ['One size'], image: 'lune.webp', description: 'Rounded sterling silver hoops fold inward at their ends, giving a familiar shape a quieter, sculptural rhythm.', availability: 'Available', new: true },
  { id: 'aube-drop-earrings', sku: 'MA-GE-004', name: 'Aube Drop Earrings', metal: 'Gold', purity: '18K', fineness: 0.75, category: 'Earrings', net: 7.5, gross: 7.5, making: 380, stoneValue: 0, referencePrice: 970, collections: ['gold', 'everyday'], colors: ['Yellow gold'], sizes: ['One size'], image: 'aube.webp', description: 'Two polished gold volumes balance on each earring, moving lightly and catching the light as you turn.', availability: 'Available', new: true },
  { id: 'ruban-cuff', sku: 'MA-GB-005', name: 'Ruban Cuff', metal: 'Gold', purity: '14K', fineness: 14 / 24, category: 'Bracelets', net: 17.2, gross: 17.2, making: 480, stoneValue: 0, referencePrice: 1540, collections: ['gold', 'signature'], colors: ['Yellow gold', 'Rose gold'], sizes: ['Small', 'Medium', 'Large'], image: 'ruban.webp', description: 'A ribbon of gold turns in on itself, alternating between flat facets and soft, curved planes.', availability: 'Made to order' },
  { id: 'ligne-de-lumiere', sku: 'MA-DB-006', name: 'Ligne de Lumière', metal: 'Gold', purity: '18K', fineness: 0.75, category: 'Bracelets', net: 9.2, gross: 9.68, making: 390, stoneValue: 1490, referencePrice: 2670, diamond: { type: 'Lab-grown', carat: 2.4, cut: 'Round brilliant', colour: 'G', clarity: 'VS2', report: 'Illustrative diamond specifications' }, collections: ['diamonds', 'bridal', 'everyday'], colors: ['White gold'], sizes: ['16 cm', '17 cm', '18 cm'], image: 'ligne.webp', description: 'A fine line of round brilliant lab-grown diamonds follows the wrist in an articulated white gold setting.', availability: 'Available' },
  { id: 'jardin-emerald', sku: 'MA-GR-007', name: 'Jardin Emerald Ring', metal: 'Gold', purity: '18K', fineness: 0.75, category: 'Rings', net: 6.7, gross: 7.12, making: 510, stoneValue: 1950, referencePrice: 3100, stone: 'Cushion-cut emerald, 2.10 ct', collections: ['gold', 'signature'], colors: ['Yellow gold'], sizes: ['EU 49', 'EU 51', 'EU 53', 'EU 55', 'EU 57'], image: 'jardin.webp', description: 'A deep green cushion-cut emerald rests between generous gold shoulders, with a low profile that keeps the colour close to the hand.', availability: 'Made to order', new: true },
  { id: 'serein-band', sku: 'MA-SR-008', name: 'Serein Band', metal: 'Silver', purity: '925', fineness: 0.925, category: 'Rings', net: 10.6, gross: 10.6, making: 160, stoneValue: 0, referencePrice: 210, collections: ['silver', 'everyday'], colors: ['Sterling silver'], sizes: ['EU 54', 'EU 56', 'EU 58', 'EU 60', 'EU 62'], image: 'serein.webp', description: 'A generous sterling silver band with a rounded interior and a clear uninterrupted surface.', availability: 'Available', men: true },
  { id: 'or-pur-ingot', sku: 'MA-GM-009', name: 'Or Pur Ingot', metal: 'Gold', purity: '24K', fineness: 0.999, category: 'Precious metal', net: 10, gross: 10, making: 86, stoneValue: 0, referencePrice: 1150, collections: ['gold'], colors: ['Yellow gold'], sizes: ['10 g'], image: 'ingot.webp', description: 'An illustrative 10-gram fine gold ingot with a raised border and a polished face.', availability: 'Available' },
  { id: 'argent-pendant', sku: 'MA-SN-010', name: 'Argent Pendant', metal: 'Silver', purity: '925', fineness: 0.925, category: 'Necklaces', net: 9.4, gross: 9.4, making: 180, stoneValue: 0, referencePrice: 220, collections: ['silver', 'everyday'], colors: ['Sterling silver'], sizes: ['42 cm', '46 cm'], image: 'argent.webp', description: 'A polished, domed silver pendant threaded on a fine chain. Its soft contours catch the light as the pendant turns.', availability: 'Available', new: true },
  { id: 'onde-bracelet', sku: 'MA-SB-011', name: 'Onde Bracelet', metal: 'Silver', purity: '925', fineness: 0.925, category: 'Bracelets', net: 18.3, gross: 18.3, making: 260, stoneValue: 0, referencePrice: 330, collections: ['silver', 'signature'], colors: ['Sterling silver'], sizes: ['Small', 'Medium', 'Large'], image: 'onde.webp', description: 'An open sterling silver bangle with an undulating surface and polished, tapered tips.', availability: 'Made to order' },
  { id: 'halo-pendant', sku: 'MA-DN-012', name: 'Halo Pendant', metal: 'Gold', purity: '18K', fineness: 0.75, category: 'Necklaces', net: 4.6, gross: 4.74, making: 475, stoneValue: 720, referencePrice: 1680, diamond: { type: 'Lab-grown', carat: 0.7, cut: 'Round brilliant', colour: 'F', clarity: 'VS1', report: 'Illustrative diamond specifications' }, collections: ['gold', 'diamonds', 'bridal'], colors: ['Yellow gold'], sizes: ['40 cm', '45 cm'], image: 'halo.webp', description: 'A single luminous diamond framed in a fine gold bezel and suspended from a delicate chain.', availability: 'Available', new: true },
  { id: 'celeste-studs', sku: 'MA-DE-013', name: 'Céleste Studs', metal: 'Platinum', purity: '950', fineness: 0.95, category: 'Earrings', net: 3.4, gross: 3.60, making: 450, stoneValue: 1800, referencePrice: 2490, diamond: { type: 'Natural', carat: 1, cut: 'Round brilliant', colour: 'G', clarity: 'VS2', report: 'Illustrative diamond grading report' }, collections: ['diamonds', 'bridal', 'everyday'], colors: ['Platinum'], sizes: ['One size'], image: 'celeste.webp', description: 'Round brilliant diamonds in open, four-prong platinum settings that sit close to the ear.', availability: 'Available' },
]

export function matchesProductSearch(product: Product, query: string) {
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const collectionNames = collections.filter(item => product.collections.includes(item.slug)).map(item => item.title)
  const specification = product.diamond ? `diamond ${product.diamond.type}` : ''
  const searchable = normalize([product.name, product.sku, product.category, product.metal, product.purity, product.stone, specification, ...collectionNames].join(' '))
  return normalize(query).trim().split(/\s+/).every(word => searchable.includes(word))
}

export const nav = [
  { name: 'New Arrivals', to: '/jewellery?edit=new' },
  { name: 'Jewellery', to: '/jewellery' },
  { name: 'Gold', to: '/collections/gold' },
  { name: 'Silver', to: '/collections/silver' },
  { name: 'Diamonds', to: '/collections/diamonds' },
  { name: 'Collections', to: '/collections' },
  { name: 'Bespoke', to: '/bespoke' },
  { name: 'Our Story', to: '/maison' },
]
