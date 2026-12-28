/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import type { Session } from 'next-auth'

const sessionState: { value: { data: Session | null; status: 'authenticated' | 'unauthenticated' | 'loading' } } = {
  value: { data: null, status: 'unauthenticated' },
}

jest.mock('next-auth/react', () => ({
  useSession: () => sessionState.value,
}))
jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

// jsdom 26 locks every Location property (including `href`) as a non-configurable
// "unforgeable" own descriptor on the location instance, and assigning to
// `window.location.href` triggers a "navigation not implemented" error without
// updating the location.
//
// To intercept the assignment for assertion, we reach into jsdom's internal
// impl object (held under a Symbol-keyed slot on the wrapper) and override its
// `href` setter on the impl class. Production code stays untouched; the
// captured value lands in `hrefHolder`.
const hrefHolder: { value: string } = { value: '' }
const locationWrapper = window.location as unknown as Record<symbol, unknown>
const implSymbol = Object.getOwnPropertySymbols(locationWrapper).find(
  (s) => s.toString() === 'Symbol(impl)',
)
if (!implSymbol) {
  throw new Error('Could not locate jsdom Location impl symbol')
}
const locationImpl = locationWrapper[implSymbol] as Record<string, unknown>
// Replace the impl's href setter; the wrapper's set href() forwards via
// `esValue[implSymbol]["href"] = V`, which lands on our override.
Object.defineProperty(locationImpl, 'href', {
  configurable: true,
  enumerable: true,
  get() { return hrefHolder.value },
  set(v: string) { hrefHolder.value = v },
})

beforeEach(() => {
  hrefHolder.value = ''
  sessionState.value = { data: null, status: 'unauthenticated' }
})

const events = [
  {
    id: 'e1',
    name: 'Spring Regatta',
    location: 'Miami',
    event_url: null,
    start_date: '2026-04-10',
    end_date: '2026-04-12',
    rental_event_products: [
      {
        product_id: 'p1',
        rental_price_cents: 10500,
        rental_price_per_day_cents: 3500,
        late_fee_cents: 1500,
        reserve_cutoff_days: 14,
        capacity: 10,
        inventory_status: 'available',
      },
    ],
  },
] as never

describe('ReserveBookingUI Pay-click auth branch', () => {
  function respond(status: number, body: object) {
    global.fetch = jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body })
  }

  async function submitForm() {
    const { ReserveBookingUI } = await import('@/app/reserve/ReserveBookingUI')
    render(<ReserveBookingUI events={events} defaultProductId="p1" />)
    fireEvent.change(screen.getByLabelText(/select event/i), { target: { value: 'e1' } })
    fireEvent.change(screen.getByLabelText(/sail number/i), { target: { value: 'US-1' } })
    fireEvent.click(screen.getByRole('button', { name: /reserve.*pay/i }))
  }

  it('signed-out: goes straight to payment without an account', async () => {
    respond(200, { url: 'https://checkout.stripe.com/pay' })
    await submitForm()
    await waitFor(() => expect(window.location.href).toBe('https://checkout.stripe.com/pay'))
    expect(screen.queryByText(/sign in/i)).not.toBeInTheDocument()
  })

  it('announces a server error and lets the customer try again', async () => {
    respond(409, { error: 'Sold out. No units remain.' })
    await submitForm()
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Sold out'))
    expect(screen.getByRole('button', { name: /reserve.*pay/i })).toBeEnabled()
  })

  it('is usable again when the browser Back button restores the page', async () => {
    respond(200, { url: 'https://checkout.stripe.com/pay' })
    await submitForm()
    expect(await screen.findByRole('button', { name: /opening secure payment/i })).toBeDisabled()
    fireEvent(window, new Event('pageshow'))
    expect(screen.getByRole('button', { name: /reserve.*pay/i })).toBeEnabled()
  })

  it('$0 event: the server asks for sign-in, and the selection is kept', async () => {
    respond(401, { error: 'Please sign in to reserve this event.' })
    await submitForm()
    await waitFor(() => expect(window.location.href).not.toBe(''))
    expect(window.location.href).toMatch(/^\/login\?callbackUrl=/)
    const callbackUrl = decodeURIComponent(window.location.href.split('callbackUrl=')[1])
    expect(callbackUrl).toMatch(/^\/reserve\?/)
    const params = new URLSearchParams(callbackUrl.split('?')[1])
    expect(params.get('reservation_type')).toBe('rental_event')
    expect(params.get('product_id')).toBe('p1')
    expect(params.get('event_id')).toBe('e1')
    expect(params.get('sail_number')).toBe('US-1')
  })
})
