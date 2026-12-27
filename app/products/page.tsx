import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { listStorefrontProducts } from '@/lib/db/storefront'
import type { StorefrontProduct } from '@/lib/commerce/types'
import { ProductSpotlight } from './ProductSpotlight'
import { ProductTile } from './ProductTile'

export const metadata: Metadata = {
  title: 'Products | NAVO Marine Technologies',
  description:
    'Buy or rent the Vakaros Atlas 2, or book a race management package for your regatta.',
  openGraph: {
    title: 'Products | NAVO Marine Technologies',
    description:
      'Buy or rent the Vakaros Atlas 2, or book a race management package for your regatta.',
    images: ['/products/atlas2/basic.png'],
  },
}

// Product catalog is admin-managed — render per request, never prerender
export const dynamic = 'force-dynamic'

type ProductDisplay = {
  eyebrow: string
  eyebrowLogo?: string
  eyebrowLogoAlt?: string
  tagline: string
  description: string
  bullets: string[]
  image: string
  imageAlt: string
  accentImage?: string
  accentImageAlt?: string
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
  spotlight?: boolean
  order: number
}

const PRODUCT_DISPLAY: Record<string, ProductDisplay> = {
  'atlas-2': {
    eyebrow: 'Vakaros Atlas 2',
    eyebrowLogo: '/partners/2.png',
    eyebrowLogoAlt: 'Vakaros',
    tagline: 'Position, heading and start-line data on one display.',
    description:
      'The Atlas 2 tracks your boat\'s position, heading and start-line timing. With RaceSense, its position is accurate to 25 centimeters.',
    bullets: [
      'Dual-band L1 + L5 GNSS positioning',
      'Start, compass and lift/header modes',
      'Pairs with the Vakaros mobile app',
    ],
    image: '/products/atlas2/basic.png',
    imageAlt: 'Vakaros Atlas 2 sailing instrument display showing start mode',
    accentImage: '/products/atlas2/iphone-mock-1.png',
    accentImageAlt: 'Vakaros mobile app screen paired with Atlas 2',
    primaryHref: '/products/atlas-2',
    primaryLabel: 'Learn more',
    secondaryHref: '/reserve',
    secondaryLabel: 'Reserve a unit',
    spotlight: true,
    order: 0,
  },
  'race-committee-package': {
    eyebrow: 'Race committee',
    tagline: 'A tablet set up for the race committee.',
    description:
      'The committee tablet arrives with race software installed for your signal boat.',
    bullets: [
      '1× committee tablet, set up before delivery',
      'Runs up to 3 events at the same time',
      'Onboarding and remote support included',
    ],
    image: '/rc-standard.jpg',
    imageAlt: 'Race committee operating from the signal boat with a tablet',
    primaryHref: '/packages',
    primaryLabel: 'Book package',
    secondaryHref: '/packages',
    secondaryLabel: 'See what\'s included',
    order: 1,
  },
  'rc-wl-course-package': {
    eyebrow: 'Windward-leeward',
    tagline: 'Atlas 2 units for course management.',
    description:
      'Atlas 2 units, a committee tablet and setup support for windward-leeward racing.',
    bullets: [
      '5× Atlas 2 units',
      '1× committee tablet',
      'Setup before the event and on-call support',
    ],
    image: '/windward-leeward-new.jpg',
    imageAlt: 'Windward-leeward course with sailboats rounding under spinnaker',
    primaryHref: '/packages',
    primaryLabel: 'Book package',
    secondaryHref: '/packages',
    secondaryLabel: 'See what\'s included',
    order: 2,
  },
  'racesense-management-services': {
    eyebrow: 'Race management',
    tagline: 'A race director on site for your event.',
    description:
      'NAVO sends a race director and provides the data platform during your event.',
    bullets: [
      'Dedicated race director on site',
      'Data platform during the event',
      'Expenses invoiced separately after the event',
    ],
    image: '/race-management-official.jpg',
    imageAlt: 'J/70 fleet sailing downwind at the 2024 J/70 World Championship',
    primaryHref: '/packages',
    primaryLabel: 'Request a quote',
    secondaryHref: '/contact',
    secondaryLabel: 'Talk to our team',
    order: 3,
  },
}

function formatPrice(product: StorefrontProduct, display: ProductDisplay): string {
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
  const amount = usd.format(product.pricing.amountCents / 100)
  // Atlas 2 is a one-time purchase; packages are day-rate rentals.
  if (display.order === 0) return `From ${amount}`
  return `${amount} / day`
}

export default async function ProductsPage() {
  const products = await listStorefrontProducts()
  const ordered = [...products]
    .map((p) => ({ product: p, display: PRODUCT_DISPLAY[p.slug] }))
    .filter((entry): entry is { product: StorefrontProduct; display: ProductDisplay } =>
      Boolean(entry.display),
    )
    .sort((a, b) => a.display.order - b.display.order)

  const spotlight = ordered.find((entry) => entry.display.spotlight)
  const tiles = ordered.filter((entry) => !entry.display.spotlight)

  return (
    <>
      <Navbar />
      <main className="bg-navy-900 pb-24">
        {spotlight && (
          <ProductSpotlight
            eyebrow={spotlight.display.eyebrow}
            eyebrowLogo={spotlight.display.eyebrowLogo}
            eyebrowLogoAlt={spotlight.display.eyebrowLogoAlt}
            name={spotlight.product.name}
            tagline={spotlight.display.tagline}
            description={spotlight.display.description}
            priceLabel={formatPrice(spotlight.product, spotlight.display)}
            primaryHref={spotlight.display.primaryHref}
            primaryLabel={spotlight.display.primaryLabel}
            secondaryHref={spotlight.display.secondaryHref}
            secondaryLabel={spotlight.display.secondaryLabel}
            heroImage={spotlight.display.image}
            heroImageAlt={spotlight.display.imageAlt}
            accentImage={spotlight.display.accentImage}
            accentImageAlt={spotlight.display.accentImageAlt}
          />
        )}

        {tiles.length > 0 && (
          <section className="bg-navy-800/40 py-20 sm:py-24">
            <div className="mx-auto max-w-7xl px-6">
              <div className="mb-12 text-center">
                <p className="text-xs uppercase tracking-[0.28em] text-cyan-glow">
                  Race management
                </p>
                <h2 className="font-heading mt-3 text-4xl font-semibold text-white sm:text-5xl">
                  Packages for race officers
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-base text-white/60">
                  Book a committee tablet, a set of Atlas 2 units, or a race director on site.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {tiles.map((entry, i) => (
                  <ProductTile
                    key={entry.product.id}
                    eyebrow={entry.display.eyebrow}
                    name={entry.product.name}
                    tagline={entry.display.tagline}
                    description={entry.display.description}
                    priceLabel={formatPrice(entry.product, entry.display)}
                    bullets={entry.display.bullets}
                    primaryHref={entry.display.primaryHref}
                    primaryLabel={entry.display.primaryLabel}
                    secondaryHref={entry.display.secondaryHref}
                    secondaryLabel={entry.display.secondaryLabel}
                    image={entry.display.image}
                    imageAlt={entry.display.imageAlt}
                    index={i}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
