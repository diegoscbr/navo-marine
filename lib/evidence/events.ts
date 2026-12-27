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

export type EventRole = 'event-partner'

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

export type EvidenceLogo = {
  src: string
  alt: string
  width: number
  height: number
  /** Dark artwork that needs a white background to stay readable */
  onWhite?: boolean
  /** Detailed artwork that needs more height to read */
  tall?: boolean
}

export type EvidenceEvent = {
  id: string
  name: string
  logo: EvidenceLogo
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
    logo: { src: '/class-logos/snipe.svg', alt: 'Snipe class', width: 81, height: 32 },
    dates: 'September 19 to 26, 2026',
    endDate: '2026-09-26',
    venue: 'Club Marítimo de Mahón, Menorca, Spain',
    timing: 'completed',
    status: 'documented',
    role: 'event-partner',
    roleSourceId: 'notice',
    summary:
      'NAVO supplied rental Atlas 2 units. Every boat had to carry a Vakaros device. The organizer sent sailors who needed one to the NAVO reservation page.',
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
    logo: { src: '/class-logos/c420.png', alt: 'Club 420 class', width: 195, height: 62 },
    dates: 'February 13 to 15, 2027',
    endDate: '2027-02-15',
    venue: 'Jensen Beach, Florida',
    timing: 'upcoming',
    status: 'documented',
    role: 'event-partner',
    roleSourceId: 'event-page',
    summary:
      'NAVO will supply rental Atlas 2 units. The class is trying RaceSense at this event, and every boat needs a unit.',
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
    logo: {
      src: '/event-logos/halloween-howler.png',
      alt: 'Howler Regatta, Coconut Grove Sailing Club',
      width: 400,
      height: 390,
      onWhite: true,
      tall: true,
    },
    dates: 'October 24 to 25, 2026',
    endDate: '2026-10-25',
    venue: 'Coconut Grove Sailing Club, Miami, Florida',
    timing: 'completed',
    status: 'stated',
    role: 'event-partner',
    roleSourceId: null,
    summary:
      'The race committee used RaceSense for every fleet except Opti Green Fleet. Vakaros reported it as the first Optimist regatta run on RaceSense.',
    facts: [
      { value: 216, unit: 'entries', sourceId: 'vakaros' },
      { value: 107, unit: 'Optimists on one start line', sourceId: 'vakaros' },
      { value: 5, unit: 'races', sourceId: 'vakaros' },
      { value: 0, unit: 'general recalls', sourceId: 'vakaros' },
    ],
    sources: [
      {
        id: 'vakaros',
        label: 'Vakaros event report',
        url: 'https://www.vakaros.com/blogs/news/youth-sailing-is-changing-miami-just-proved-it',
      },
      {
        id: 'event-page',
        label: 'Club regatta page',
        url: 'https://www.cgsc.org/halloween-howler-2026/',
      },
    ],
  },
]

/** Clubs that run their racing on Vakaros. Shown on the landing page and /about. */
export const USED_BY = [
  {
    id: 'cgsc',
    name: 'Coconut Grove Sailing Club',
    summary: 'Runs its racing on Vakaros.',
    logo: {
      src: '/clubs/cgsc.png',
      alt: 'Coconut Grove Sailing Club burgee',
      width: 622,
      height: 417,
      tall: true,
    } satisfies EvidenceLogo,
    source: {
      label: 'Read the Vakaros report',
      url: 'https://www.vakaros.com/blogs/news/youth-sailing-is-changing-miami-just-proved-it',
    },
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
