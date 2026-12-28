/**
 * @jest-environment node
 *
 * Guest checkout on /reserve: no account, email collected by Stripe.
 */
import { NextRequest } from 'next/server'

jest.mock('@/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/lib/db/client', () => ({ supabaseAdmin: { from: jest.fn() } }))
jest.mock('@/lib/stripe/client', () => ({
  stripe: { checkout: { sessions: { create: jest.fn(), retrieve: jest.fn(), expire: jest.fn() } } },
}))
jest.mock('@/lib/db/events', () => ({ getEventProduct: jest.fn(), getEventPricing: jest.fn() }))
jest.mock('@/lib/db/fleet', () => ({ getFleetAvailability: jest.fn() }))
jest.mock('@/lib/email/gmail', () => ({ sendEmail: jest.fn().mockResolvedValue(undefined) }))
jest.mock('@/lib/cron/reservation-lifecycle', () => ({ cancelExpiredHold: jest.fn() }))

import { POST } from '@/app/api/checkout/route'
import { auth } from '@/lib/auth'
import { getPaymentResult } from '@/lib/checkout/payment-result'
import { cancelExpiredHold } from '@/lib/cron/reservation-lifecycle'
import { supabaseAdmin } from '@/lib/db/client'
import { getEventPricing, getEventProduct } from '@/lib/db/events'
import { getFleetAvailability } from '@/lib/db/fleet'
import { sendEmail } from '@/lib/email/gmail'
import { stripe } from '@/lib/stripe/client'
import { fulfillCheckoutSession } from '@/lib/stripe/webhook'

const sessions = stripe.checkout.sessions as unknown as Record<'create' | 'retrieve' | 'expire', jest.Mock>
const from = supabaseAdmin.from as jest.Mock
const GUEST = '11111111-1111-4111-8111-111111111111'
const free = { available: true, capacity: 5, reserved: 1, remaining: 4 }

/** Every query method chains. Awaiting the chain, or .single(), gives `result`. */
function query(result: object) {
  const chain: Record<string, jest.Mock> & { then?: unknown } = {}
  for (const m of ['select', 'like', 'eq', 'gt', 'insert', 'update']) chain[m] = jest.fn(() => chain)
  chain.single = jest.fn().mockResolvedValue(result)
  chain.then = (ok: (v: object) => unknown) => Promise.resolve(result).then(ok)
  return chain
}

function db({ unpaid = [] as object[], networkHolds = 0 } = {}) {
  const lookup = query({ data: unpaid, error: null })
  const count = query({ count: networkHolds, error: null })
  const insert = query({ data: { id: 'res-1' }, error: null })
  from.mockReset()
  from.mockReturnValueOnce(lookup).mockReturnValueOnce(count).mockReturnValue(insert)
  return { lookup, insert }
}

function book(body: object = {}, headers: Record<string, string> = {}) {
  return POST(
    new NextRequest('http://localhost/api/checkout', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        reservation_type: 'rental_event',
        product_id: 'p1',
        event_id: 'e1',
        sail_number: 'USA-1',
        extra_days: 0,
        ...body,
      }),
    }),
  )
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(auth as jest.Mock).mockResolvedValue(null)
  ;(getEventPricing as jest.Mock).mockResolvedValue({ start_date: '2027-02-01', end_date: '2027-02-03' })
  ;(getEventProduct as jest.Mock).mockResolvedValue({ rental_price_per_day_cents: 4000 })
  ;(getFleetAvailability as jest.Mock).mockReset().mockResolvedValue(free)
  sessions.create.mockReset().mockResolvedValue({ id: 'cs_new', url: 'https://pay/new' })
})

describe('booking as a guest', () => {
  it('reaches payment signed out, and Stripe is left to collect the email', async () => {
    const { insert } = db()
    const res = await book()

    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ url: 'https://pay/new' })
    expect(sessions.create.mock.calls[0][0].customer_email).toBeUndefined()
    expect(insert.insert).toHaveBeenCalledWith(
      expect.objectContaining({ customer_email: '', user_id: expect.stringMatching(/^guest:[0-9a-f]{16}:[0-9a-f-]{36}$/) }),
    )
    expect(res.headers.get('set-cookie')).toMatch(/navo_guest=.*HttpOnly/i)
  })

  it('never emails an address from the request before payment', async () => {
    db()
    await book({ confirmation_email: 'victim@example.org', customer_email: 'victim@example.org' })
    expect(sendEmail).not.toHaveBeenCalled()
    expect(JSON.stringify(sessions.create.mock.calls)).not.toContain('victim@example.org')
  })

  it.each(['purchase', 'regatta_package', 'rental_custom'])('still needs sign-in for %s', async (type) => {
    expect((await book({ reservation_type: type })).status).toBe(401)
  })

  it('still needs sign-in for a $0 event, because Stripe never sees it', async () => {
    ;(getEventProduct as jest.Mock).mockResolvedValue({ rental_price_per_day_cents: 0 })
    expect((await book()).status).toBe(401)
  })

  it('limits unpaid bookings from one network', async () => {
    db({ networkHolds: 5 })
    expect((await book()).status).toBe(429)
    expect(sessions.create).not.toHaveBeenCalled()
  })
})

describe('coming back after cancelling', () => {
  const unpaid = {
    id: 'res-old',
    stripe_checkout_session_id: 'cs_old',
    sail_number: 'USA-1',
    extra_days: 0,
    total_cents: 12000,
  }

  it('same details: returns the same payment page, even when that was the last unit', async () => {
    const { lookup } = db({ unpaid: [unpaid] })
    ;(getFleetAvailability as jest.Mock).mockResolvedValue({ ...free, available: false })
    sessions.retrieve.mockResolvedValue({ status: 'open', url: 'https://pay/old' })

    const res = await book({}, { cookie: `navo_guest=${GUEST}` })
    expect(await res.json()).toMatchObject({ url: 'https://pay/old' })
    expect(lookup.like).toHaveBeenCalledWith('user_id', `guest:%:${GUEST}`)
    expect(sessions.create).not.toHaveBeenCalled()
  })

  it('changed details: closes the old payment page, then frees the unit', async () => {
    db({ unpaid: [unpaid] })
    sessions.retrieve.mockResolvedValue({ status: 'open', url: 'https://pay/old' })
    const res = await book({ sail_number: 'USA-2' }, { cookie: `navo_guest=${GUEST}` })
    expect(await res.json()).toMatchObject({ url: 'https://pay/new' })
    expect(sessions.expire).toHaveBeenCalledWith('cs_old')
    expect(cancelExpiredHold).toHaveBeenCalledWith(expect.objectContaining({ id: 'res-old' }))
  })

  it('never frees a booking whose payment page could not be closed', async () => {
    db({ unpaid: [unpaid] })
    sessions.retrieve.mockResolvedValue({ status: 'open', url: 'https://pay/old' })
    sessions.expire.mockRejectedValueOnce(new Error('already paid'))
    await book({ sail_number: 'USA-2' }, { cookie: `navo_guest=${GUEST}` })
    expect(cancelExpiredHold).not.toHaveBeenCalled()
  })
})

describe('two people taking the last unit', () => {
  it('releases the booking when saving it oversells the fleet', async () => {
    db()
    ;(getFleetAvailability as jest.Mock)
      .mockResolvedValueOnce(free)
      .mockResolvedValueOnce({ available: false, capacity: 1, reserved: 2, remaining: 0 })
      .mockResolvedValue({ available: false, capacity: 1, reserved: 1, remaining: 0 })
    from
      .mockReturnValueOnce(query({ data: { id: 'res-1' }, error: null }))
      .mockReturnValue(query({ data: [], count: 0, error: null }))

    const res = await book()
    expect(res.status).toBe(409)
    expect(sessions.expire).toHaveBeenCalledWith('cs_new')
    expect(cancelExpiredHold).toHaveBeenCalledWith(expect.objectContaining({ id: 'res-1' }))
  })
})

describe('after payment', () => {
  it('sends the confirmation to the email typed on Stripe', async () => {
    const reservation = query({
      data: { id: 'res-1', user_id: `guest:x:${GUEST}`, unit_id: null, total_cents: 12000, customer_email: '', product_id: null },
      error: null,
    })
    from.mockReset().mockReturnValue(reservation)
    await fulfillCheckoutSession({
      id: 'cs_new',
      payment_intent: 'pi_1',
      customer_email: null,
      customer_details: { email: 'guest@example.org' },
    } as never)
    expect(reservation.update).toHaveBeenCalledWith(expect.objectContaining({ customer_email: 'guest@example.org' }))
    expect(sendEmail).toHaveBeenCalledTimes(1)
    expect((sendEmail as jest.Mock).mock.calls[0][0]).toBe('guest@example.org')
  })

  const paid = {
    payment_status: 'paid',
    metadata: { user_id: `guest:x:${GUEST}` },
    customer_details: { email: 'guest@example.org' },
  }

  it('shows the email only to the browser that booked', async () => {
    sessions.retrieve.mockResolvedValue(paid)
    expect(await getPaymentResult('cs_1', { userId: null, guestId: GUEST })).toEqual({ state: 'paid', email: 'guest@example.org' })
    expect(await getPaymentResult('cs_1', { userId: null, guestId: null })).toEqual({ state: 'paid', email: null })
    expect(await getPaymentResult('cs_1', { userId: 'someone', guestId: GUEST.replace('1', '2') })).toEqual({ state: 'paid', email: null })
  })

  it('does not claim success for an unpaid, malformed or unreadable session', async () => {
    sessions.retrieve.mockResolvedValueOnce({ payment_status: 'unpaid' })
    expect((await getPaymentResult('cs_1', { userId: null, guestId: null })).state).toBe('unpaid')
    expect((await getPaymentResult('../x', { userId: null, guestId: null })).state).toBe('unknown')
    sessions.retrieve.mockRejectedValueOnce(new Error('down'))
    expect((await getPaymentResult('cs_1', { userId: null, guestId: null })).state).toBe('unknown')
  })
})
