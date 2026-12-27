import Link from 'next/link'
import { ClassMark } from '@/components/ui/ClassMark'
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
      <h2 id="event-strip" className="sr-only">
        Events NAVO has partnered on
      </h2>
      <div className="mx-auto max-w-7xl px-6">
        <ul className="flex flex-col items-center justify-center gap-4 md:flex-row md:items-start md:gap-8 lg:gap-16">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/about#${event.id}`}
                className="group flex flex-col items-center gap-1 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marine-300"
              >
                <span className="text-xs font-medium uppercase tracking-widest text-white/70">
                  Event partner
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
