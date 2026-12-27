/*
 * Event evidence: the only place event claims on the site come from.
 *
 *  Rules, enforced by publishedEvents() and by the tests:
 *   - 'unconfirmed' events never reach the site
 *   - every published event names its role and links at least one source
 *   - a 'documented' or 'confirmed' role links the source that names NAVO;
 *     a 'stated' role is NAVO's own word, and the card says so
 *   - every published number names the source it was counted from
 *   - an 'upcoming' event disappears after its last day, until someone
 *     records what actually happened
 *
 *  Evidence table and checklist: docs/evidence/event-evidence.md
 *  Keep this file free of imports so scripts/verify-evidence.mjs can load it.
 */

export type EvidenceStatus = 'confirmed' | 'documented' | 'stated' | 'unconfirmed'

export type EventRole = 'ran-races' | 'operated-racesense' | 'supplied-units' | 'event-partner'

export type EvidenceSource = {
  id: string
  label: string
  url: string
}

export type EvidenceFact = {
  value: number
  unit: string
  sourceId: string
}

export type EvidenceEvent = {
  id: string
  name: string
  className: string
  classLogo?: { src: string; width: number; height: number }
  dates: string
  /** Last day of the event, YYYY-MM-DD */
  endDate: string
  venue: string
  timing: 'completed' | 'upcoming'
  status: EvidenceStatus
  /** Null until the role is known */
  role: EventRole | null
  /** Source that names NAVO. Null only while unconfirmed or stated by NAVO */
  roleSourceId: string | null
  summary: string
  facts: EvidenceFact[]
  sources: EvidenceSource[]
}

export const ROLE_LABELS: Record<EventRole, string> = {
  'ran-races': 'Ran the races',
  'operated-racesense': 'Operated RaceSense',
  'supplied-units': 'Supplied rental units',
  'event-partner': 'Event partner',
}

export const STATUS_LABELS: Record<EvidenceStatus, string> = {
  confirmed: 'Confirmed by organizer',
  documented: 'Supported by documents',
  stated: 'Role stated by NAVO. The links cover the event itself',
  unconfirmed: 'Unconfirmed',
}

export const EVIDENCE_EVENTS: EvidenceEvent[] = [
  {
    id: 'snipe-worlds-2026',
    name: 'Snipe World Championship 2026',
    className: 'Snipe',
    classLogo: { src: '/class-logos/snipe.svg', width: 81, height: 32 },
    dates: 'September 19–26, 2026',
    endDate: '2026-09-26',
    venue: 'Club Marítimo de Mahón, Menorca, Spain',
    timing: 'completed',
    status: 'documented',
    role: 'supplied-units',
    roleSourceId: 'notice',
    summary:
      'Every boat had to carry a Vakaros device. The organizer’s first notice to competitors sent sailors who needed one to NAVO’s reservation page.',
    facts: [
      { value: 88, unit: 'entries', sourceId: 'results' },
      { value: 9, unit: 'races', sourceId: 'results' },
    ],
    sources: [
      {
        id: 'notice',
        label: 'Notice to Competitors No. 01',
        url: 'https://www.racingrulesofsailing.org/notices/15449.pdf?event_id=12973',
      },
      {
        id: 'results',
        label: 'Final results',
        url: 'https://snipe.org/wp-content/uploads/2026/09/Snipe-World-Championship-INDEX-5.pdf',
      },
    ],
  },
  {
    id: 'c420-midwinters-2027',
    name: 'Club 420 Midwinters 2027',
    className: 'Club 420',
    classLogo: { src: '/class-logos/c420.png', width: 195, height: 62 },
    dates: 'February 13–15, 2027',
    endDate: '2027-02-15',
    venue: 'Jensen Beach, Florida',
    timing: 'upcoming',
    status: 'documented',
    role: 'supplied-units',
    roleSourceId: 'event-page',
    summary:
      'The class is trying RaceSense at this event, and every boat needs a unit. The event page sends sailors to NAVO to rent one.',
    facts: [],
    sources: [
      {
        id: 'event-page',
        label: 'Official event page',
        url: 'https://theclubspot.com/regatta/1Cyis2K2Fr',
      },
      {
        id: 'class-news',
        label: 'Class announcement',
        url: 'https://club420.org/news/article/vakaros-at-2027-fleet-race-midwinters',
      },
    ],
  },
  {
    id: 'halloween-howler-2026',
    name: 'Halloween Howler 2026',
    className: 'Optimist',
    classLogo: { src: '/class-logos/optimist.png', width: 90, height: 112 },
    dates: 'October 24–25, 2026',
    endDate: '2026-10-25',
    venue: 'Coconut Grove Sailing Club, Miami, Florida',
    timing: 'completed',
    status: 'stated',
    role: 'event-partner',
    roleSourceId: null,
    summary:
      'Every boat sailed with an Atlas 2, and the racing ran on RaceSense. Vakaros called it the first Optimist regatta in the world to do so.',
    facts: [{ value: 216, unit: 'entries', sourceId: 'vakaros' }],
    sources: [
      {
        id: 'vakaros',
        label: 'Vakaros event report',
        url: 'https://www.vakaros.com/blogs/news/youth-sailing-is-changing-miami-just-proved-it',
      },
    ],
  },
]

function hasSource(event: EvidenceEvent, id: string | null): boolean {
  return id !== null && event.sources.some((source) => source.id === id)
}

/** An event earns a place on the live site only if every claim has a source. */
export function isPublishable(event: EvidenceEvent, now: Date = new Date()): boolean {
  if (event.status === 'unconfirmed' || event.role === null) return false
  if (event.sources.length === 0) return false
  if (event.status !== 'stated' && !hasSource(event, event.roleSourceId)) return false
  if (!event.facts.every((fact) => hasSource(event, fact.sourceId))) return false

  const today = now.toISOString().slice(0, 10)
  return event.timing === 'completed' || today <= event.endDate
}

export function publishedEvents(
  now: Date = new Date(),
  events: EvidenceEvent[] = EVIDENCE_EVENTS,
): EvidenceEvent[] {
  return events.filter((event) => isPublishable(event, now))
}

/** True on Vercel preview deployments and nowhere else. Gates unfinished copy. */
export function showDrafts(): boolean {
  return process.env.VERCEL_ENV === 'preview'
}
