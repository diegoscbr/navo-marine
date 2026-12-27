import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { EventRecord } from '@/components/sections/EventRecord'
import { draftEvents, publishedEvents, showDrafts } from '@/lib/evidence/events'

export const metadata: Metadata = {
  title: 'About | NAVO Marine Technologies',
  description:
    'Events where NAVO Marine supplied Vakaros Atlas 2 rental units, with links to the organizer documents.',
}

// Rebuild daily so an upcoming event drops off once its last day has passed.
export const revalidate = 86400

const roles = [
  { term: 'Ran the races', meaning: 'NAVO led the race committee on the water.' },
  {
    term: 'Operated RaceSense',
    meaning: 'NAVO ran the RaceSense system for the event’s race committee.',
  },
  {
    term: 'Supplied rental units',
    meaning: 'NAVO was the event’s source for Atlas 2 rentals. The organizer ran the racing.',
  },
]

export default function AboutPage() {
  const drafts = showDrafts() ? draftEvents() : []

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
              NAVO Marine rents Vakaros Atlas 2 units to sailors and offers RaceSense management to
              clubs and classes. Below are events where we supplied the rentals, and what each
              organizer published about it.
            </p>
          </div>
        </section>

        <EventRecord events={publishedEvents()} drafts={drafts} />

        <section aria-labelledby="roles" className="pb-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2
              id="roles"
              className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              What each role means
            </h2>
            <dl className="mt-6 max-w-3xl divide-y divide-white/10">
              {roles.map((role) => (
                <div key={role.term} className="py-4">
                  <dt className="text-base font-semibold text-white">{role.term}</dt>
                  <dd className="mt-1 text-base text-white/85">{role.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {drafts.length > 0 && (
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
              Tell us the class, dates and expected fleet size.
            </p>
            <div className="mt-8">
              <Button variant="primary" href="/contact">
                Contact NAVO
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
