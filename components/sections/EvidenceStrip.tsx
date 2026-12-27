import Link from 'next/link'
import { ClassMark } from '@/components/ui/ClassMark'
import { ROLE_LABELS, type EvidenceEvent } from '@/lib/evidence/events'

type EvidenceStripProps = {
  events: EvidenceEvent[]
  drafts?: EvidenceEvent[]
}

/** Compact event list. Each item links to its sources on /about. */
export function EvidenceStrip({ events, drafts = [] }: EvidenceStripProps) {
  const items = [...events, ...drafts]
  if (items.length === 0) return null

  return (
    <div className="mx-auto w-full max-w-5xl rounded-xl border border-white/[0.08] bg-navy-900/85 p-4 text-left sm:p-6">
      <h2 className="text-sm font-medium text-white/85">
        Events where the organizer named NAVO for Atlas 2 rentals
      </h2>
      <ul className="mt-2 flex flex-col sm:mt-4 md:flex-row md:gap-6">
        {items.map((event) => (
          <li key={event.id} className="md:flex-1">
            <Link
              href={`/about#${event.id}`}
              className="group flex min-h-11 items-center gap-4 rounded-lg py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marine-300 md:h-full md:flex-col md:items-start md:gap-3"
            >
              <span className="flex h-8 w-20 shrink-0 items-center">
                <ClassMark event={event} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-white underline-offset-4 group-hover:underline sm:text-base">
                  {event.name}
                </span>
                <span className="block text-xs text-white/85 sm:text-sm">
                  {event.role === null
                    ? 'Draft: needs a source'
                    : event.timing === 'upcoming'
                      ? 'Upcoming rental supplier'
                      : ROLE_LABELS[event.role]}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
