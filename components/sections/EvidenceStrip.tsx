import Link from 'next/link'
import { ClassMark } from '@/components/ui/ClassMark'
import type { EvidenceEvent } from '@/lib/evidence/events'

type EvidenceStripProps = {
  events: EvidenceEvent[]
  drafts?: EvidenceEvent[]
}

const STRIP_LABELS = {
  'ran-races': 'Ran the races',
  'operated-racesense': 'RaceSense operator',
  'supplied-units': 'Rental supplier',
  attended: 'Attended',
} as const

function stripLabel(event: EvidenceEvent): string {
  if (event.role === null) return 'Draft: needs a source'
  const label = STRIP_LABELS[event.role]
  return event.timing === 'upcoming' ? `Upcoming ${label.toLowerCase()}` : label
}

/** Event band styled like AuthorityStrip. Each item links to its sources on /about. */
export function EvidenceStrip({ events, drafts = [] }: EvidenceStripProps) {
  const items = [...events, ...drafts]
  if (items.length === 0) return null

  return (
    <section
      aria-labelledby="event-strip"
      className="border-t border-white/10 bg-navy-800/50 py-6 md:py-8"
    >
      <h2 id="event-strip" className="sr-only">
        Events where the organizer named NAVO for Atlas 2 rentals
      </h2>
      <div className="mx-auto max-w-7xl px-6">
        <ul className="flex flex-col items-center justify-center gap-4 md:flex-row md:items-start md:gap-8 lg:gap-16">
          {items.map((event) => (
            <li key={event.id}>
              <Link
                href={`/about#${event.id}`}
                className="group flex flex-col items-center gap-1 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marine-300"
              >
                <span className="text-xs font-medium uppercase tracking-widest text-white/70">
                  {stripLabel(event)}
                </span>
                <span className="flex h-10 items-center justify-center">
                  <ClassMark event={event} />
                </span>
                <span className="text-sm text-white/85 underline-offset-4 group-hover:underline">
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
