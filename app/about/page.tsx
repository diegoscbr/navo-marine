import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { EventRecord } from '@/components/sections/EventRecord'
import { UsedBy } from '@/components/sections/UsedBy'
import { publishedEvents, showDrafts } from '@/lib/evidence/events'

export const metadata: Metadata = {
  title: 'About | NAVO Marine Technologies',
  description:
    'NAVO Marine is an official Vakaros partner. See the regattas we worked on and the documents behind each one.',
}

// Rebuild daily so an upcoming event drops off once its last day has passed.
export const revalidate = 86400

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24">
        <section className="pt-24">
          <div className="mx-auto max-w-5xl px-6">
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              About NAVO Marine
            </h1>
            <p className="mt-6 max-w-3xl text-lg text-white/85">
              NAVO Marine is an official Vakaros partner. We sell and rent Atlas 2 units, and we offer
              race management for clubs and classes.
            </p>
          </div>
        </section>

        <EventRecord events={publishedEvents()} />

        <div className="mb-16">
          <UsedBy />
        </div>

        {showDrafts() && (
          <section aria-labelledby="team" className="pb-16">
            <div className="mx-auto max-w-5xl px-6">
              <div className="rounded-xl border border-dashed border-white/40 p-6">
                <h2 id="team" className="font-heading text-2xl font-semibold text-white">
                  Draft: the people behind NAVO
                </h2>
                <p className="mt-2 max-w-3xl text-base text-white/85">
                  Names, photos and story go here once NAVO chooses them. This block appears on
                  preview deployments only.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="pb-24">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Planning a regatta?
            </h2>
            <p className="mt-4 max-w-3xl text-lg text-white/85">
              Send us the class, dates and expected fleet size.
            </p>
            <div className="mt-8">
              <Button variant="primary" href="/regattas#request">
                Request help
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
