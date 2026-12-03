import { countries, type CountryCode } from './data'

const editDetails = [
  {
    slug: 'dubai', city: 'Dubai', country: 'AE',
    summary: 'Sculptural gold in the warmth of sandstone and silk.',
    story: 'The last light on a sandstone screen traces the same clean curves as a polished gold collar. In the Dubai edit, a single strong silhouette carries the look, with rounded drops and a polished cuff for contrast.',
    alt: 'A woman in dark silk wearing a sculptural gold collar beside a sunlit sandstone screen',
    featured: ['solstice-collar', 'aube-drop-earrings', 'ruban-cuff'],
  },
  {
    slug: 'london', city: 'London', country: 'GB',
    summary: 'Platinum and silver against the softness of tailored wool.',
    story: 'Overcast light and the quiet proportions of a London townhouse set the tone. An oval solitaire, folded silver hoops and a sculpted bangle bring just enough light to charcoal tailoring.',
    alt: 'A woman in charcoal tailoring wearing a solitaire ring beside a London townhouse window',
    featured: ['etoile-solitaire', 'lune-sculptural-hoops', 'onde-bracelet'],
  },
  {
    slug: 'new-york', city: 'New York', country: 'US',
    summary: 'Diamonds after dark, framed by the lights of Manhattan.',
    story: 'The evening edit borrows its rhythm from the lit windows of Manhattan. A tennis bracelet makes an uninterrupted line of light. Diamond studs and a bezel-set pendant catch it in smaller flashes.',
    alt: 'A woman wearing diamond studs and a tennis bracelet overlooking the Manhattan skyline at dusk',
    featured: ['ligne-de-lumiere', 'celeste-studs', 'halo-pendant'],
  },
] as const satisfies readonly { slug: string; city: string; country: CountryCode; summary: string; story: string; alt: string; featured: readonly string[] }[]

export const cityEdits = editDetails.map(({ country, ...details }) => ({
  ...details,
  destination: countries.find(item => item.code === country)!,
  title: `The ${details.city} Edit`,
  path: `/edits/${details.slug}`,
  image: `edit-${details.slug}.webp`,
  mobile: `edit-${details.slug}-small.webp`,
}))

export type CityEdit = (typeof cityEdits)[number]
