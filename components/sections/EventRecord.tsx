import { ClassMark } from '@/components/ui/ClassMark'
import { ROLE_LABELS, STATUS_LABELS, type EvidenceEvent } from '@/lib/evidence/events'

type EventRecordProps = {
  events: EvidenceEvent[]
  drafts?: EvidenceEvent[]
}

function EventCard({ event }: { event: EvidenceEvent }) {
  const headingId = `${event.id}-name`
  const isDraft = event.role === null

  return (
    <li
      id={event.id}
      aria-labelledby={headingId}
      className={`scroll-mt-24 rounded-xl border bg-navy-800 p-6 ${
        isDraft ? 'border-dashed border-white/40' : 'border-white/[0.08]'
      }`}
    >
      <div className="flex h-8 items-center">
        <ClassMark event={event} />
      </div>

      <h3 id={headingId} className="mt-4 font-heading text-2xl font-semibold text-white">
        {event.name}
      </h3>
      <p className="mt-1 text-base text-white/85">
        {event.dates}. {event.venue}.
      </p>

      <p className="mt-4 text-base text-white/85">
        <strong className="font-semibold text-white">
          NAVO’s role: {event.role === null
            ? 'needs a source'
            : event.timing === 'upcoming'
              ? 'upcoming rental supplier'
              : ROLE_LABELS[event.role].toLowerCase()}
          .
        </strong>{' '}
        {event.summary}
      </p>

      {event.facts.length > 0 && (
        <p className="mt-4 font-heading text-lg text-white">
          {event.facts.map((fact) => `${fact.value} ${fact.unit}`).join(', ')}
        </p>
      )}

      {event.sources.length > 0 && (
        <ul
          aria-label={`Sources for ${event.name}`}
          className="mt-2 flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-6"
        >
          {event.sources.map((source) => (
            <li key={source.id}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-base text-marine-300 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-marine-300"
              >
                {source.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-2 text-sm text-white/85">
        {isDraft
          ? 'Draft. This card appears on preview deployments only.'
          : `${STATUS_LABELS[event.status]}.`}
      </p>
    </li>
  )
}

/** Full event cards with role, numbers and links to the source documents. */
export function EventRecord({ events, drafts = [] }: EventRecordProps) {
  return (
    <section aria-labelledby="event-record" className="py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2
          id="event-record"
          className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Events you can check
        </h2>
        <p className="mt-4 max-w-3xl text-lg text-white/85">
          We list an event only when a document from the organizer or class names NAVO. Open the
          links to read it yourself.
        </p>
        <ul className="mt-10 flex flex-col gap-6">
          {[...events, ...drafts].map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </ul>
      </div>
    </section>
  )
}
