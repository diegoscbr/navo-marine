import type { Metadata } from 'next'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { HowlerProof } from '@/components/sections/HowlerProof'
import { RegattaRequest } from '@/components/sections/RegattaRequest'
import { RegattaTimeline } from '@/components/sections/RegattaTimeline'
import { Button } from '@/components/ui/Button'
import { PACKAGE_CONTENT } from '@/lib/content/packages'

export const metadata: Metadata = {
  title: 'Run a regatta | NAVO Marine Technologies',
  description:
    'Vakaros RaceSense for clubs and classes: rental units, a race committee tablet, or a race director on site.',
}

const PACKAGES = [
  { slug: 'race-committee-package', name: 'Race Committee Package' },
  { slug: 'rc-wl-course-package', name: 'R/C Windward Leeward Course Package' },
  { slug: 'racesense-management-services', name: 'RaceSense Management Services' },
]

const QUESTIONS = [
  {
    question: 'What link do I print in the notice of race?',
    answer: 'Print navomarine.com/reserve. We add your regatta to the list on that page.',
  },
  {
    question: 'What does each boat need?',
    answer: 'An Atlas 2 or an Atlas Edge. Vakaros says RaceSense works only with these two.',
  },
  {
    question: 'What does the race committee need?',
    answer:
      'An Atlas 2 at each end of the starting line and a tablet with the Vakaros Race Control app.',
  },
  {
    question: 'How many boats can it handle?',
    answer: 'Vakaros designed RaceSense for fleets of more than 100 boats.',
  },
  {
    question: 'Can our class switch features off?',
    answer:
      'Yes. Vakaros says any class can turn off distance to the line and speed. Youth events turn them off as standard.',
  },
  {
    question: 'What do sailors do before the first race?',
    answer:
      'They update the unit and bring it to check-in. An event volunteer links it to their entry.',
  },
]

export default function RegattasPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24">
        <section className="py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h1 className="font-heading text-4xl font-semibold text-white [text-wrap:balance] sm:text-5xl">
              Run a regatta with RaceSense
            </h1>
            <p className="mt-6 max-w-3xl text-lg text-white/85">
              RaceSense knows where each boat is at the start, to within 25 centimeters. The race
              committee can call back the boats that were early and let the rest race.
            </p>
            <div className="mt-8">
              <Button variant="primary" href="#request">
                Request help
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="timeline" className="pb-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2
              id="timeline"
              className="mb-8 font-heading text-3xl font-semibold text-white sm:text-4xl"
            >
              Before, during and after
            </h2>
            <RegattaTimeline detailed />
          </div>
        </section>

        <HowlerProof />

        <section aria-labelledby="packages" className="py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2
              id="packages"
              className="font-heading text-3xl font-semibold text-white sm:text-4xl"
            >
              Choose how much help you need
            </h2>
            <dl className="mt-6 max-w-3xl divide-y divide-white/10">
              {PACKAGES.map(({ slug, name }) => (
                <div key={slug} className="py-4">
                  <dt className="text-lg font-semibold text-white">{name}</dt>
                  <dd className="mt-1 text-base text-white/85">
                    {PACKAGE_CONTENT[slug].description}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <Button variant="ghost" href="/packages">
                See prices and book
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="questions" className="border-t border-white/10 py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2
              id="questions"
              className="font-heading text-3xl font-semibold text-white sm:text-4xl"
            >
              Questions race committees ask
            </h2>
            <dl className="mt-6 max-w-3xl divide-y divide-white/10">
              {QUESTIONS.map(({ question, answer }) => (
                <div key={question} className="py-4">
                  <dt className="text-lg font-semibold text-white">{question}</dt>
                  <dd className="mt-1 text-base text-white/85">{answer}</dd>
                </div>
              ))}
            </dl>
            <a
              href="https://www.vakaros.com/pages/racesense-resources"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center text-base text-marine-300 underline underline-offset-4 hover:text-white"
            >
              Vakaros questions and guides
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </section>

        <div className="border-t border-white/10 bg-navy-800/50">
          <RegattaRequest />
        </div>
      </main>
      <Footer />
    </>
  )
}
