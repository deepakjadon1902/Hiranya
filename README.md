# Hiranya Fine Jewels

A local fine jewellery storefront and administration demo. The storefront opens with India and INR as the shopping context.

## The name

**Hiranya** uses the Sanskrit **हिरण्य** (*hiraṇya*), meaning gold. The name takes inspiration from the golden imagery of Hiraṇyagarbha in Rigveda 10.121. [Monier-Williams dictionary entry](https://www.wisdomlib.org/definition/hiranya) · [Vedic text and commentary](https://vishvasa.github.io/vedAH_Rk/shAkalam/saMhitA/sarva-prastutiH/10/121/)

| Name | Sanskrit meaning |
| --- | --- |
| Svarna · स्वर्ण | Gold. [Dictionary](https://sanskrit.uohyd.ac.in/SKT/MW/310.html) |
| Vajra · वज्र | Diamond or thunderbolt, associated with Indra. [Dictionary](https://www.tuninst.net/SED-MW/download-prem/v.htm) |
| Ratnamala · रत्नमाला | A necklace of jewels or pearls. [Dictionary](https://sanskrit.uohyd.ac.in/SKT/MW/215.html) |
| Manikya · माणिक्य | Ruby. [Dictionary](https://sanskrit.uohyd.ac.in/SKT/MW/201.html) |
| Chudamani · चूडामणि | A jewel worn at the crown of the head. [Dictionary](https://sanskrit.uohyd.ac.in/SKT/MW/90.html) |

## Editorial benchmark study

The storefront borrows interaction patterns, not logos, copy or proprietary artwork, from the public shopping experiences of leading luxury Maisons. The shared cues are a category-first navigation, collection-led storytelling, strong gifting moments, visible boutique or appointment support, and reassuring service information alongside the product.

- [Van Cleef & Arpels](https://www.vancleefarpels.com/us/en/home.html) and [Tiffany & Co.](https://www.tiffany.com/) informed the collection-first navigation, category tiles and gifting emphasis.
- [Bvlgari](https://www.bulgari.com/en-us/) and [Harry Winston](https://www.harrywinston.com/en) informed appointment, Maison-story and client-care touchpoints.
- [Graff](https://www.graff.com/us-en/home/), [Buccellati](https://www.buccellati.com/en_us/) and [Mikimoto](https://www.mikimotoamerica.com/us_en/jewelry) informed boutique discovery, wishlist, availability, comparison and product-filter conventions.
- [Boucheron](https://www.boucheron.com/us/) and [Cartier service guidance](https://int.cartier.com/en/collections/accessories/accessories.viewall.html) informed the placement of size, care, shipping, returns and gifting/personalisation guidance near shopping actions.

Hiranya keeps these ideas in its own aubergine, champagne, emerald, oxblood and midnight palettes, with original photography and a clearly labelled demo layer for simulated prices, stock and service outcomes.

## Run locally

Node.js 20.19+ or 22.12+ is required by Vite.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the Local URL Vite prints, normally `http://127.0.0.1:5173/`. On macOS and Linux, use `npm` in place of `npm.cmd`. Use `npm run build` to type-check and build to `dist/`, or `npm run preview` to preview that build. The repository includes `vercel.json` and `public/_redirects` so direct visits to `/admin`, `/admin/orders` and other admin screens resolve through the React application on Vercel, Netlify and Cloudflare-style static hosts. If your host uses a custom rewrite file, send `/admin` and `/admin/*` to `/index.html` with status 200; otherwise the browser may show a server 404 before React can load the admin panel.

## Client demonstration

1. On the homepage, open the country selector and switch from India to the United Arab Emirates or United Kingdom. Compare the converted prices in the ticker.
2. Open Gold, choose 22K under Purity and open Solstice Collar. Try the thumbnails, full-screen zoom and the indicative price breakdown.
3. Choose a size, add the necklace to the bag and close the drawer. Open Diamonds and save a piece to the wishlist.
4. Open Precious Metal Rates. Switch between gold, silver and platinum, change the unit and try the four time periods.
5. Open Bespoke, complete the design brief and preview its confirmation.
6. Return to the bag and continue to checkout. Select **Use example details**, choose a delivery method and place a demo order. The confirmation is available under **My orders**.

For the demo account, use `alex@example.com` or another example email. The demo takes no password. Wishlist, bag, saved items, preferences, demo profile, saved addresses and completed demo orders persist locally in the browser.

## Jewellery card reveals

Scroll to **Discover our collections** or **Signature pieces** on the homepage to see the adapted Sakura editorial poster. Its lettering assembles from the centre as each card enters the viewport. The Solstice feature also lifts its copy panel into place. The photography and links are available from the start. Reduced-motion preferences show the finished poster.

The React and TypeScript components live under `src/components`. The reusable poster is in `src/components/ui/sakura-editorial-poster.tsx` with its own stylesheet. This UI folder separates reusable components from page content and matches the usual shadcn component location. Vite already loads Tailwind CSS through `src/styles/base.css`.

```tsx
import SakuraEditorialPoster from './components/ui/sakura-editorial-poster'

export default function PosterDemo() {
  return <SakuraEditorialPoster
    title="Solstice"
    className="aspect-[3/2]"
    scene={<img src="/images/solstice-velvet.webp" alt="Gold collar on burgundy velvet" />}
  />
}
```

To add components from the shadcn registry later, configure the `@/*` alias to `src/*` in TypeScript and Vite, then run `npx shadcn@latest init`. Use `src/styles/base.css` as the Tailwind stylesheet and `src/components/ui` for UI components. [shadcn Vite setup](https://ui.shadcn.com/docs/installation/vite)

## The City Edits

Open **The City Edits** on the homepage or under **Collections**. Dubai pairs sculptural gold with warm sandstone, London pairs platinum and silver with charcoal tailoring, and New York frames diamonds against the Manhattan skyline. Each editorial opens three pieces from the catalogue. The destination control switches the shop to UAE/AED, UK/GBP or US/USD and saves the choice for pricing, delivery estimates and checkout.

The selected destination also applies the storefront palette and homepage campaign. Dubai uses emerald, brushed gold and sand. London uses oxblood, platinum and warm stone. New York uses midnight blue, silver and cool pearl. Other destinations use Hiranya’s aubergine, champagne and ivory palette. A city’s editorial keeps its own palette while shoppers browse it in their preferred currency.

Light surfaces carry catalogue details and checkout forms. Deeper colours frame campaign photography and the footer. Desktop City Edit cards use a 4:5 crop, campaign photographs use 3:2 frames, and catalogue images use square frames. The mobile layout gives images and text separate space. Text and control colours were evaluated against WCAG 2.2 contrast and reflow criteria. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## International checkout

Use **Shopping destination** and **Checkout language** in the country selector or account preferences. Checkout and order confirmation are available in English, French, German, Arabic and Hindi. Arabic reads right to left. The catalogue and administration are in English.

The demo supports 13 destinations and 12 currencies. Checkout and saved addresses use the selected destination’s address fields. For example, Canada accepts an alphanumeric postal code, Japan uses a prefecture, and the UAE and Hong Kong flows skip postal codes. The phone field accepts an international calling code independently of the shipping destination.

The order estimate and order record use the currency’s minor units, so Japanese yen is displayed without decimal places. New orders store the exact checkout amount in the shopper’s currency. Admin Orders supports a destination filter. Order CSVs include the recorded checkout currency and amount alongside USD reporting fields. Existing orders retain their prior USD-based estimates.

Product size guides show inside circumference and approximate diameter for rings with EU sizes, and centimetres and inches for pieces with listed lengths. [ISO ring-sizing reference](https://www.iso.org/standard/65408.html)

The demo performs basic format checks and uses simulated exchange rates, shipping, duties, taxes and payment. Carrier address validation, live payment and country-specific legal review are production integrations. [UPU addressing guidance](https://www.upu.int/en/Postal-Solutions/Programmes-Services/Addressing-Solutions) · [Unicode CLDR currency formatting](https://unicode.org/reports/tr35/tr35-numbers.html) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Admin demonstration

Open `/admin` on the same local URL as the storefront, or use **Demo admin** in the storefront footer. The administration workspace is open in this local demo. Use sample customer and contact details when trying the forms.

1. In **Products**, create a draft with a SKU, price, dimensions, at least one collection and stock on hand. Add a library image or upload a JPEG, PNG or WebP. Change the listing to active to publish it. Archive it to remove it from browsing while keeping historical order items.
2. In **Inventory**, record receipts or corrections and check the movement history. Ready-to-ship stock is deducted at checkout. A confirmed cancellation or refund returns the previously deducted quantity. Stock is tracked by product SKU.
3. In **Discounts**, create an offer or use the seeded **HIRANYA10** code on a bag with at least USD 100 of jewellery value. **Settings** controls the reference prefix, standard shipping threshold and reporting currency.
4. Return to the storefront and place a demo order using **Use example details**. Find it in **Orders** or **Customers**. Record processing, demo tracking, delivery and refund, or cancel a new or processing order.
5. Open **Reports** and select **Browser only** to see the effect of your checkout. The 7-, 30- and 90-day views show sales, order value, session activity, product and category sales, destinations and refund totals. Periods use UTC. Report CSVs use USD.
6. The **Client requests** screen collects example bespoke briefs, contact messages, appointment preferences and newsletter subscriptions from the storefront. Open a request to close or reopen it.

Orders, customer examples, discounts, catalogue edits, requests, stock and analytics persist in this browser. The sample orders and simulated sessions are included by default. Payments and fulfilment are simulated. The admin and storefront read the same local records.

## Routes

| Area | Routes |
| --- | --- |
| Storefront | `/`, `/jewellery` |
| Catalogue views | `/jewellery?edit=new`, `/jewellery?edit=gemstone`, `/jewellery?edit=men`, `/jewellery?category=Necklaces`, `/jewellery?q=gold` and other filter or search values |
| Collections | `/collections`, `/collections/gold`, `/collections/silver`, `/collections/diamonds`, `/collections/bridal`, `/collections/everyday`, `/collections/signature` |
| City edits | `/edits`, `/edits/dubai`, `/edits/london`, `/edits/new-york` |
| Product detail | `/jewellery/solstice-collar`, `/jewellery/etoile-solitaire`, `/jewellery/lune-sculptural-hoops`, `/jewellery/aube-drop-earrings`, `/jewellery/ruban-cuff`, `/jewellery/ligne-de-lumiere`, `/jewellery/jardin-emerald`, `/jewellery/serein-band`, `/jewellery/or-pur-ingot`, `/jewellery/argent-pendant`, `/jewellery/onde-bracelet`, `/jewellery/halo-pendant`, `/jewellery/celeste-studs` |
| Market references | `/precious-metal-rates` |
| Shopping | `/wishlist`, `/bag`, `/checkout`, `/order-confirmation/:order` |
| Client account | `/account`, `/account/sign-in`, `/account/create`, `/account/profile`, `/account/orders`, `/account/addresses`, `/account/preferences` |
| Our story and bespoke | `/bespoke`, `/maison` |
| Demo admin | `/admin`, `/admin/orders`, `/admin/orders/:id`, `/admin/products`, `/admin/inventory`, `/admin/customers`, `/admin/discounts`, `/admin/requests`, `/admin/reports`, `/admin/settings` |
| Client care | `/support`, `/support/contact`, `/support/faq`, `/support/jewellery-care`, `/support/shipping`, `/support/returns`, `/support/international`, `/support/authenticity`, `/support/consultation`, `/support/social` |
| Policies | `/legal`, `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/shipping`, `/legal/returns`, `/legal/duties`, `/legal/pricing` |
| Fallback | Unrecognized paths show a storefront 404 with a route home. |

## Implementation

React and TypeScript with Vite, Tailwind CSS and design tokens, React Router, Context, Motion, Lucide, React Hook Form, Zod and Recharts. The catalogue supports search, filter and sort controls, grid and list layouts, quick view, comparison and pagination by load more. Product pages include a responsive gallery, selectable options, an indicative pricing breakdown, and similar pieces.

- `src/data.ts` supplies 13 products, six collections, 13 destinations, 12 currencies and localized demo delivery settings.
- `src/services.ts` defines exchange and market provider interfaces. The simulated XAU, XAG and XPT snapshot updates at minute boundaries. History is generated for four periods. Fixed illustrative exchange rates convert the underlying USD values. Pricing applies metal weight and fineness, workmanship, stones and a house adjustment. Duties, taxes and delivery are separate.
- `src/shop.tsx` owns shopping preferences, bag and wishlist. `src/commerceStore.ts` implements the local stock, order, discount and checkout rules. `src/commerce.tsx` persists the shared demo records. The lazy-loaded `src/admin/` area runs operations and reporting on those records.
- Checkout, consultation, client support and newsletter forms simulate their outcomes. Image attachments stay in the current consultation session. Product images are illustrative. Two products offer a distinct alternate angle. Other products use detail crops. The Depth control tilts the selected photograph with a keyboard- and touch-friendly slider.
- The campaign, jewellery and collection cards use layered CSS perspective and highlights. Main headings flip into view. The effects respect the operating system's reduced-motion preference.

## Production integration checklist

- Catalogue, product assets, stock, variants, pricing and stock reservation.
- Validated metal spot and historical feeds, FX quotes and rate provenance.
- Identity, customer profiles, address books, cross-device wishlists and consent-aware data storage.
- Checkout backend, payment gateway, fraud controls, shipping and tracking, order fulfilment and notifications.
- Destination-specific taxes, import duties, landed-cost rules, and returns and refunds.
- Consultation intake, file storage, appointment scheduling, support, and email subscription services.
- Catalogue translations, product certificates and approved legal and sourcing information.

## Original images

### City Edits campaign

The built-in ImageGen tool generated three illustrative campaign photographs. The desktop and mobile files are in `public/images/`.

- **Dubai** (`edit-dubai.webp`, `edit-dubai-small.webp`). Use case: photorealistic-natural. A 3:2 landscape luxury fine-jewellery campaign photograph for a city-inspired editorial, capturing the warm late-afternoon light of Dubai. On the right of center, an adult woman in a flowing ink-brown silk high-neck evening dress with dark slicked-back hair, naturally textured medium-brown skin, a bold polished yellow-gold collar necklace and round yellow-gold drop earrings. A pale sandstone screen with elegant, spare geometric openings casts long architectural shadows in the background, with restrained brushed brass and earthy browns. Crop between crown and waist, calm side profile, luxury magazine photography, understated contemporary Gulf design references. Keep her neck and collar clearly readable from the middle of the frame for a 4:5 crop, no hands near the jewellery. Dark honey light on the gold, true reflections, natural film depth. No signage, text, logos, borders or watermarks.
- **London** (`edit-london.webp`, `edit-london-small.webp`). Use case: photorealistic-natural. A 3:2 landscape luxury fine-jewellery campaign photograph for a city-inspired London editorial. In the center, a poised adult woman wearing a charcoal tailored wool jacket sits beside a tall Georgian townhouse window. One hand rests horizontally in a natural relaxed pose on the back of a dark chair at center, prominently showcasing one elegant oval solitaire diamond set in a fine platinum band. She wears small sculptural polished silver hoops. London townhouse limestone and a misty slate-gray sky are softly out of focus behind her through the window. Cinematic cloudy daylight, antique gray-green and espresso undertones, precise sharp facets on the ring, real skin and wool textures. Framing from waist to crown, with the ring and face within the central 65 percent of the frame for a 4:5 crop. Understated, classic luxury magazine photograph. No signage, text, logos or watermarks.
- **New York** (`edit-new-york.webp`, `edit-new-york-small.webp`). Use case: photorealistic-natural. A 3:2 landscape luxury fine-jewellery campaign photograph for a city-inspired New York evening editorial. At the center, an adult woman with naturally textured deep-brown skin and dark hair in a sleek evening style looks over her shoulder in a black silk dress. An elegant pair of petite round diamond studs in platinum and a fine white gold tennis bracelet on the wrist resting naturally on the edge of a dark marble window ledge are the visual focus. Out of focus, Manhattan's Art Deco buildings and window lights across the dusk skyline, no legible signage. Crop between crown and waist, elegant calm and authentic materials. Place the face, ear and wrist inside the middle 65 percent of the frame so it also works as a 4:5 crop. Restrained dusk blue and amber highlights with a few warm windows, clean reflections on the stones and no exaggerated flares. No text, logos or watermarks.

### Velvet campaign

The built-in ImageGen tool created the following photographs. The files and their responsive crops are in `public/images/`.

- **Campaign portrait** (`campaign-velvet.webp`, `campaign-velvet-mobile.webp`). Use case: photorealistic-natural. Ultra-luxury jewellery editorial website hero photograph, wide 3:2. A single cinematic photographic scene. In the RIGHT 53% of the image a poised elegant adult South Asian woman with dark swept-back hair stands angled in three-quarter profile, head turned slightly toward the camera and gaze off-frame right. Her entire face, crown of hair, and jewellery are visible in the middle two-thirds vertically, with breathing room above her head. She wears a single circular seamless polished yellow-gold omega collar (a broad smoothly curved tube tapering toward the neck closure), small sculptural gold earrings, and a tailored black silk high-neckline gown whose neckline sits below the collar. One soft warm side light on the gold metal and skin, realistically detailed and photographed with an 85 mm portrait lens; no over-retouching. The studio beyond her is deep, warm wine-black burgundy velvet with only subtle drapery, warm chiaroscuro and edge light. Keep the LEFT 45% a completely unobstructed solid near-black plum backdrop with barely visible tonal depth for ivory website headlines. No hands near the face, no props, no crowns or costume elements. Refined old-world private-collection feeling, bespoke modern art direction. No text, no letters, no logos, no borders, no watermark.
- **Solstice still life** (`solstice-velvet.webp`, `solstice-velvet-small.webp`). Use case: product-mockup. Photorealistic horizontal fine jewellery still life for an editorial story. A single thick sculptural round polished yellow gold omega collar necklace, like a smooth uninterrupted tapered gold tube bent in a generous oval with a small simple opening at the back, photographed at a low three-quarter angle, on a dark oxblood velvet display table and not on a bust. The whole object is inside the central 70% with velvet breathing room all sides. On the left a thin bevelled edge of dark red marble and dramatic velvety shadows, contrast with precisely placed warm studio highlights along the gold contours. Authentic premium commercial photo, life-sized metal, softly defined fine details, unhurried composition evocative of a private jeweller's salon. Garnet brown, dark plum, antique gold. Keep the gold sober and luminous, avoid dust, smoke, lens flares, extra jewellery, patterns, text or logos. Wide 3:2 photograph.
- **Atelier study** (`atelier-velvet.webp`, `atelier-velvet-small.webp`). Use case: photorealistic-natural. Wide 3:2 photograph for a bespoke jewellery atelier page. In an intimate historic private jeweller's studio, a pair of jeweller's hands in subtle warm window light hold a slender gold ring above a deep wine-brown leather pad, beside clean basic goldsmith tools and one ivory sketch sheet showing tiny pencil silhouettes of ring settings, no written words. Aged carved wood table, patinated brass table lamp at the far edge, tactile dark cloth and elegant warm highlights, everything curated but authentically in use. Camera at bench height and offset in a natural view; hands and the ring in central 60 percent, other elements softly receding. Widescreen framing, rich neutral shadows, no bright background, no modern clutter, no text, no logos, no watermark.

### Original campaign and catalogue


Assets live in `public/images/`. They were generated with the built-in ImageGen tool and resized or cropped for the site. The campaign, collection, product, and atelier prompts are recorded below.

- **Campaign portrait**. Use case: photorealistic-natural. Wide 3:2 landscape photographic hero for an original fine jewellery Maison called Maison Aurèle, without text. Right 55 percent of composition: cinematic tight portrait of an elegant adult woman with dark slicked-back hair, skin naturally detailed, head angled upward right with eyes softly closed, right hand raised gently beside her cheek with a gold ring, sculptural simple gold dome earrings and chunky smooth gold collar necklace. Sleek black off-shoulder dress, sophisticated tasteful styling. Left 45 percent of composition: strictly empty very dark espresso studio backdrop with brown shadows so white website typography can be overlaid. A focused warm Studio 35mm fashion light on her profile and gold. At right full face and neckline visible, dark editorial surroundings, cinematic chestnut glow towards right edge. Ancient gold, deep cocoa, no glitter or props. Ultra luxury magazine cover photography, film detail, clear gold. No text, no logo, no watermark, no split seams.
- **Collection editorials**. Use case: photorealistic-natural. A photographic contact sheet image for an original luxury jewellery website, exactly six separate full-bleed editorial pictures in an equal 3 column by 2 row grid, no gutters, no outlines, no text. Each picture subject fully within its own cell, centered with breathing space. Top left thick tubular folded gold collar on tan uneven limestone and shadows. Top center a large solitaire diamond and platinum ring on rich near black brown velvet. Top right sculptural silver earrings and sterling bangle gleaming on smooth mottled cool ivory stone. Bottom left campaign photograph of a beautiful adult woman in silk wedding attire delicately showing diamond necklace and earrings in a warm pale elegant studio. Bottom center editorial adult woman's hand stacked with fine gold rings over a cream cashmere sleeve, on pale beige. Bottom right rich emerald gemstone cocktail ring on chiseled dark olive rock. Premium true-to-life macro commercial jewellery photography, house editorial, clean and intentional natural textures, rich contrast and neutral warmth. Each cell square if possible. No text or watermark.
- **Catalogue still lifes**. Use case: product-mockup. Photorealistic commercial ecommerce product photography flat contact sheet. EXACT 3 columns and 3 rows, 9 equally sized square cells with NO gutters or borders. Every cell is individual jewellery product on its own matching full-bleed warm light ivory beige background, each product clearly centered and separated from edges. Row 1: 1 sculptural thick round polished gold omega collar necklace in an oval with narrow gap, 2 classic white platinum ring with oval brilliant solitaire diamond, 3 pair of sculptural polished sterling silver loop earrings. Row 2: 4 pair of contemporary gold spherical drop earrings, 5 chunky gold twisted open cuff bracelet, 6 delicate white gold diamond tennis bracelet. Row 3: 7 rich green emerald cushion gemstone ring in gold, 8 plain bold men’s polished sterling silver band, 9 a small lustrous rectangular pure gold ingot engraved with abstract unbranded insignia. Intentional rich natural details, beautiful natural studio shadows, warm luxury editorial aesthetic, same color background across cells, no words or watermarks, subject entirely contained in each individual cell.
- **Additional products and angles**. Use case: product-mockup. Photorealistic commercial ecommerce product photography contact sheet, EXACT 3 columns and 2 rows with NO gutters or borders and evenly cut cells. All warm ivory stone with natural studio shadows and matching luxurious editorial light. Each product centered and contained in its cell. Top left: domed silver pendant with fine chain. Top middle: single wide sterling silver undulating bangle. Top right: single round brilliant diamond framed in gold bezel pendant with fine chain. Bottom left: pair of round brilliant diamond studs in four prong platinum. Bottom middle: sculptural thick round polished gold omega collar necklace in an oval, elevated close-up angle showing the smooth curve and hidden fastening. Bottom right: classic oval brilliant solitaire diamond in a slim platinum ring, viewed side-on to show prongs. No words or symbols, no watermark.
- **Atelier and showroom**. Use case: photorealistic-natural. Two editorial photographs side by side with exactly equal widths and no gutter, one wide contact sheet. Left image only: warm chiaroscuro closeup of an experienced jeweller's hands shaping a gold ring with fine tools at an antique wooden workbench, visible warm dark apron, low incandescent lighting, jewellery craft magazine photography, arranged horizontally. Right image only: luxury classical architectural interior Parisian jewellery atelier showroom with grand arch, ivory carved stone and a sculptural display table holding a small gold ornament in golden hour sunlight, design editorial photograph, luminous warm mood. No logos and no text.
#   H i r a n y a  
 
