/*
 * Event evidence: the only place event claims on the site come from.
 *
 *  Rules, enforced by publishedEvents() and by the tests:
 *   - 'unconfirmed' events never reach production
 *   - every published event names its role and links a role source
 *   - every published number names the source it was counted from
 *   - an 'upcoming' event disappears after its last day, until someone
 *     records what actually happened
 *
 *  Evidence table and checklist: docs/evidence/event-evidence.md
 *  Keep this file free of imports so scripts/verify-evidence.mjs can load it.
 */

export type EvidenceStatus = 'confirmed' | 'documented' | 'unconfirmed'

export type EventRole = 'ran-races' | 'operated-racesense' | 'supplied-units' | 'attended'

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
  /** Null until a source outside NAVO names the role */
  role: EventRole | null
  roleSourceId: string | null
  summary: string
  facts: EvidenceFact[]
  sources: EvidenceSource[]
}

export const ROLE_LABELS: Record<EventRole, string> = {
  'ran-races': 'Ran the races',
  'operated-racesense': 'Operated RaceSense',
  'supplied-units': 'Supplied rental units',
  attended: 'Attended',
}

export const STATUS_LABELS: Record<EvidenceStatus, string> = {
  confirmed: 'Confirmed by organizer',
  documented: 'Supported by documents',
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
    id: 'wawasee-e-scow-open-2026',
    name: 'Wawasee E Scow Open 2026',
    className: 'E Scow',
    dates: 'June 13–14, 2026',
    endDate: '2026-06-14',
    venue: 'Lake Wawasee, Syracuse, Indiana',
    timing: 'completed',
    status: 'documented',
    role: 'supplied-units',
    roleSourceId: 'nor',
    summary:
      'The race committee used Vakaros RaceSense. The notice of race named NAVO as the rental source and the contact for rental questions.',
    facts: [
      { value: 38, unit: 'boats', sourceId: 'results' },
      { value: 4, unit: 'races', sourceId: 'results' },
    ],
    sources: [
      {
        id: 'nor',
        label: 'Notice of race, section 1.2.5',
        url: 'https://drive.google.com/file/d/1L6esqKYzanFRvx_Cn_wW213FeCKsoQsq/view',
      },
      {
        id: 'results',
        label: 'Final results',
        url: 'https://drive.google.com/file/d/1sKqmLx_UKvsB7NVTZ_uOK1af-r73itSx/view',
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
    // To publish: add a source that names NAVO, set role and roleSourceId,
    // then change status. See docs/evidence/event-evidence.md, row 4.
    id: 'star-worlds-2026',
    name: 'Star World Championship 2026',
    className: 'Star',
    classLogo: { src: '/class-logos/star.png', width: 200, height: 177 },
    dates: 'November 9–14, 2026',
    endDate: '2026-11-14',
    venue: 'Coral Reef Yacht Club, Coconut Grove, Florida',
    timing: 'completed',
    status: 'unconfirmed',
    role: null,
    roleSourceId: null,
    summary: 'No public document found so far names NAVO’s role at this event.',
    facts: [],
    sources: [],
  },
]

function hasSource(event: EvidenceEvent, id: string | null): boolean {
  return id !== null && event.sources.some((source) => source.id === id)
}

/** An event earns a place on the live site only if every claim has a source. */
export function isPublishable(event: EvidenceEvent, now: Date = new Date()): boolean {
  if (event.status === 'unconfirmed' || event.role === null) return false
  if (!hasSource(event, event.roleSourceId)) return false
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

/** Unconfirmed events, for labelled placeholders on preview deployments only. */
export function draftEvents(events: EvidenceEvent[] = EVIDENCE_EVENTS): EvidenceEvent[] {
  return events.filter((event) => event.status === 'unconfirmed')
}

/** True on Vercel preview deployments and nowhere else. */
export function showDrafts(): boolean {
  return process.env.VERCEL_ENV === 'preview'
}
