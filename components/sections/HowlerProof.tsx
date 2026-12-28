import Link from 'next/link'
import { EVIDENCE_EVENTS, STATUS_LABELS } from '@/lib/evidence/events'

/** The strongest sourced result, read from the evidence file. */
export function HowlerProof() {
  const event = EVIDENCE_EVENTS.find(({ id }) => id === 'halloween-howler-2026')
  if (!event) return null
  const report = event.sources[0]

  return (
    <section aria-labelledby="proof" className="border-y border-white/10 bg-navy-800/50 py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2 id="proof" className="font-heading text-3xl font-semibold text-white sm:text-4xl">
          What happened at the Halloween Howler
        </h2>
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
          {event.facts.map((fact) => (
            <div key={fact.unit} className="flex flex-col-reverse">
              <dt className="text-base text-white/85">{fact.unit}</dt>
              <dd className="font-heading text-5xl font-semibold text-white">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-3xl text-base text-white/85">
          Vakaros reported these numbers from {event.venue}, {event.dates}. NAVO was event partner.{' '}
          {STATUS_LABELS[event.status]}.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-6">
          <a
            href={report.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-base text-marine-300 underline underline-offset-4 hover:text-white"
          >
            {report.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Link
            href="/about"
            className="inline-flex min-h-11 items-center text-base text-marine-300 underline underline-offset-4 hover:text-white"
          >
            All events and sources
          </Link>
        </div>
      </div>
    </section>
  )
}
