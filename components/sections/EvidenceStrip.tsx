import Link from 'next/link'
import { LogoMark } from '@/components/ui/LogoMark'
import type { EvidenceEvent } from '@/lib/evidence/events'

type EvidenceStripProps = {
  events: EvidenceEvent[]
}

/** Event band styled like AuthorityStrip. Each item links to its sources on /about. */
export function EvidenceStrip({ events }: EvidenceStripProps) {
  if (events.length === 0) return null

  return (
    <section
      aria-labelledby="event-strip"
      className="border-t border-white/10 bg-navy-800/50 py-6 md:py-8"
    >
      <div className="mx-auto max-w-7xl px-6">
        <h2
          id="event-strip"
          className="text-center text-xs font-medium uppercase tracking-widest text-white/70"
        >
          Event partner
        </h2>
        <ul className="mt-3 grid grid-cols-3 gap-2 md:flex md:items-start md:justify-center md:gap-8 lg:gap-16">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/about#${event.id}`}
                className="group flex flex-col items-center gap-1 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marine-300"
              >
                <span className="flex h-16 items-center justify-center">
                  <LogoMark logo={event.logo} />
                </span>
                <span className="min-h-12 text-xs text-white/85 md:min-h-0 underline-offset-4 md:text-sm group-hover:underline">
                  {event.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
