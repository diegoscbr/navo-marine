import { existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  EVIDENCE_EVENTS,
  draftEvents,
  isPublishable,
  publishedEvents,
  showDrafts,
  type EvidenceEvent,
} from '@/lib/evidence/events'

const BEFORE_MIDWINTERS = new Date('2027-01-10T12:00:00Z')
const snipe = EVIDENCE_EVENTS.find((event) => event.id === 'snipe-worlds-2026') as EvidenceEvent
const midwinters = EVIDENCE_EVENTS.find(
  (event) => event.id === 'c420-midwinters-2027',
) as EvidenceEvent

describe('event evidence', () => {
  it('publishes only events with a role, a role source and sourced numbers', () => {
    const events = publishedEvents(BEFORE_MIDWINTERS)
    expect(events.length).toBeGreaterThan(0)
    for (const event of events) {
      const sourceIds = event.sources.map((source) => source.id)
      expect(event.status).not.toBe('unconfirmed')
      expect(event.role).not.toBeNull()
      expect(sourceIds).toContain(event.roleSourceId)
      for (const fact of event.facts) expect(sourceIds).toContain(fact.sourceId)
    }
  })

  it('links every source over https', () => {
    for (const event of EVIDENCE_EVENTS) {
      for (const source of event.sources) expect(source.url).toMatch(/^https:\/\//)
    }
  })

  it('has a file for every class logo', () => {
    for (const event of EVIDENCE_EVENTS) {
      if (!event.classLogo) continue
      expect(existsSync(join(process.cwd(), 'public', event.classLogo.src))).toBe(true)
    }
  })

  it('uses unique ids', () => {
    const ids = EVIDENCE_EVENTS.map((event) => event.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each([
    ['is unconfirmed', { status: 'unconfirmed' as const }],
    ['has no role', { role: null }],
    ['has no role source', { roleSourceId: null }],
    ['points its role at a missing source', { roleSourceId: 'missing' }],
    [
      'has a number with a missing source',
      { facts: [{ value: 88, unit: 'entries', sourceId: 'missing' }] },
    ],
  ])('rejects an event that %s', (_reason, change) => {
    expect(isPublishable(snipe)).toBe(true)
    expect(isPublishable({ ...snipe, ...change })).toBe(false)
  })

  it('drops an upcoming event the day after it ends', () => {
    expect(isPublishable(midwinters, new Date('2027-02-15T12:00:00Z'))).toBe(true)
    expect(isPublishable(midwinters, new Date('2027-02-16T12:00:00Z'))).toBe(false)
  })

  it('never lists a draft event as published', () => {
    const published = publishedEvents(BEFORE_MIDWINTERS).map((event) => event.id)
    for (const draft of draftEvents()) expect(published).not.toContain(draft.id)
  })
})

describe('showDrafts', () => {
  const original = process.env.VERCEL_ENV
  afterEach(() => {
    if (original === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = original
  })

  it.each([
    ['preview', true],
    ['production', false],
    ['development', false],
  ])('in %s returns %s', (environment, expected) => {
    process.env.VERCEL_ENV = environment
    expect(showDrafts()).toBe(expected)
  })
})
