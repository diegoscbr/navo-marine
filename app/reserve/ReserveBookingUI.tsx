'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import type { RentalEvent, DateWindow } from '@/lib/db/events'
import { daysBetween } from '@/lib/utils/dates'
import {
  buildLoginUrl,
  type RentalEventSelection,
} from '@/lib/checkout/state-codec'
import { useRehydrateSelection } from '@/lib/checkout/use-rehydrate-selection'

type Props = {
  events: RentalEvent[]
  windows: DateWindow[]
  defaultProductId: string
}

const DEFAULT_PRICE_PER_DAY_CENTS = 3500

export function ReserveBookingUI({ events, defaultProductId }: Props) {
  const { data: session, status } = useSession()
  const [activeTab, setActiveTab] = useState<'event' | 'custom'>('event')
  const needsCode = process.env.NEXT_PUBLIC_GUEST_MODE === 'verified' && status !== 'authenticated'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [verified, setVerified] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState('')
  const [sailNumber, setSailNumber] = useState('')
  const cancelled = useSearchParams().get('checkout') === 'cancelled'
  const [extraDays, setExtraDays] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useRehydrateSelection((selection) => {
    if (selection.reservation_type === 'rental_event') {
      setActiveTab('event')
      setSelectedEventId(selection.event_id)
      setSailNumber(selection.sail_number)
      if (selection.extra_days !== undefined) setExtraDays(selection.extra_days)
      return
    }
    if (selection.reservation_type === 'rental_custom') {
      setActiveTab('custom')
      setSailNumber(selection.sail_number)
      if (selection.extra_days !== undefined) setExtraDays(selection.extra_days)
    }
  })

  const selectedEvent = events.find((e) => e.id === selectedEventId)
  const eventProduct = selectedEvent?.rental_event_products?.find(
    (product) => product.product_id === defaultProductId,
  ) ?? selectedEvent?.rental_event_products?.[0]
  const selectedProductId = eventProduct?.product_id ?? defaultProductId

  const pricePerDay =
    eventProduct?.rental_price_per_day_cents ??
    selectedEvent?.rental_price_per_day_cents ??
    DEFAULT_PRICE_PER_DAY_CENTS
  const eventDays = selectedEvent
    ? daysBetween(selectedEvent.start_date, selectedEvent.end_date)
    : 0
  const totalDays = eventDays + extraDays
  const totalCents = totalDays * pricePerDay

  function handleExtraDaysChange(value: number) {
    setExtraDays(Math.min(14, Math.max(0, value)))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    // EXPERIMENT ONLY (option B)
    if (needsCode && !verified) {
      const res = await fetch('/api/checkout/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(codeSent ? { email, code } : { email }),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      setError(null)
      if (!codeSent) return setCodeSent(true)
      setVerified(true)
    }

    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservation_type: 'rental_event',
          product_id: selectedProductId,
          event_id: selectedEventId,
          sail_number: sailNumber,
          extra_days: extraDays,
        }),
      })
      const data = await res.json()

      // Only a $0 event still needs an account. Keep their answers through sign-in.
      if (res.status === 401) {
        const selection: RentalEventSelection = {
          reservation_type: 'rental_event',
          product_id: selectedProductId,
          event_id: selectedEventId,
          sail_number: sailNumber.trim(),
          ...(extraDays > 0 ? { extra_days: extraDays } : {}),
        }
        window.location.href = buildLoginUrl('/reserve', selection)
        return
      }
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong')
        setLoading(false)
        return
      }

      // Stay in the loading state while the browser leaves, so a second click does nothing.
      window.location.href = data.url
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  const unavailable = !!selectedEventId && !eventProduct

  return (
    <div className="w-full max-w-2xl">
      {/* Tab Bar */}
      <div className="flex gap-1 rounded-xl bg-white/5 p-1 mb-8">
        <button
          type="button"
          aria-pressed={activeTab === 'event'}
          onClick={() => setActiveTab('event')}
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'event'
              ? 'bg-[#1A5FE0] text-white'
              : 'text-white/70 hover:text-white'
          }`}
        >
          Rent for an event
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'custom'}
          onClick={() => setActiveTab('custom')}
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'custom'
              ? 'bg-[#1A5FE0] text-white'
              : 'text-white/70 hover:text-white'
          }`}
        >
          Custom dates
        </button>
      </div>

      {/* Custom Dates — contact us */}
      {activeTab === 'custom' && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-white/80 font-medium">Need custom dates?</p>
          <p className="mt-2 text-sm text-white/50">
            We invoice custom rentals directly. Send us your dates and we&apos;ll set up the rental.
          </p>
          <Link
            href="/contact"
            className="glass-btn glass-btn-primary mt-6 inline-flex px-8 py-3 text-sm font-medium"
          >
            Contact NAVO
          </Link>
          <p className="mt-4 text-xs text-white/70">619-288-9746 · info@navomarine.com</p>
        </div>
      )}

      {/* Event Tab */}
      {activeTab === 'event' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {cancelled && (
            <p role="status" className="rounded-lg border border-white/20 bg-white/5 p-4 text-sm text-white">
              Payment cancelled. You have not been charged, and your details are still here.
            </p>
          )}
          <label className="block">
            <span className="text-sm text-white/70 mb-2 block">Select event</span>
            <select
              required
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white"
            >
              <option value="">Choose an event...</option>
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name}, {evt.location} ({evt.start_date} to {evt.end_date})
                </option>
              ))}
            </select>
          </label>

          {selectedEvent && (
            <div className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-4">
              {/* Per-day price */}
              <div>
                <p className="text-lg font-semibold text-white">
                  ${(pricePerDay / 100).toFixed(0)}<span className="text-sm font-normal text-white/70">/day</span>
                </p>
                {eventProduct && (
                  <p className="text-xs text-white/70 mt-1">
                    Late fee: ${(eventProduct.late_fee_cents / 100).toFixed(2)} if reserved within {eventProduct.reserve_cutoff_days} days of event
                  </p>
                )}
              </div>

              {/* Extra days stepper */}
              <label className="block">
                <span className="text-sm text-white/70 mb-2 block">Additional days needed beyond the event</span>
                <input
                  type="number"
                  min={0}
                  max={14}
                  value={extraDays}
                  onChange={(e) => handleExtraDaysChange(Number(e.target.value))}
                      className="w-24 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
              </label>

              {/* Dynamic total */}
              <p className="text-sm text-white/70">
                {totalDays} {totalDays === 1 ? 'day' : 'days'} &times; ${pricePerDay / 100}/day ={' '}
                <span className="font-semibold text-white">${totalCents / 100}</span>
              </p>
            </div>
          )}

          <label className="block">
            <span className="text-sm text-white/70 mb-2 block">Sail number</span>
            <input
              type="text"
              required
              pattern=".*\S.*"
              title="Enter your sail number"
              value={sailNumber}
              onChange={(e) => setSailNumber(e.target.value)}
              placeholder="Sail number (e.g., USA-12345)"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/60"
            />
          </label>

          {/* EXPERIMENT ONLY (option B) */}
          {needsCode && (
            <label className="block">
              <span className="text-sm text-white/70 mb-2 block">Email</span>
              <input type="email" required value={email} disabled={codeSent} onChange={(e) => setEmail(e.target.value)}
                autoComplete="email" className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white" />
            </label>
          )}
          {needsCode && codeSent && (
            <label className="block">
              <span className="text-sm text-white/70 mb-2 block">6-digit code from your email</span>
              <input type="text" required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white" />
            </label>
          )}

          {/* Always in the page, so screen readers announce text that appears in it. */}
          <p role="alert" className="text-sm text-red-300 empty:hidden">
            {error ?? (unavailable ? 'No units are available to reserve for this event.' : null)}
          </p>

          <div>
            {status !== 'loading' && !needsCode && (
              <p id="pay-note" className="mb-3 text-center text-sm text-white/70">
                {status === 'authenticated' && session?.user
                  ? `We will send your confirmation to ${session.user.email}.`
                  : 'No account needed. You enter your email on the secure Stripe page.'}
              </p>
            )}
            <button
              type="submit"
              aria-describedby="pay-note"
              disabled={unavailable || loading || status === 'loading'}
              className="glass-btn glass-btn-primary w-full px-6 py-4 text-sm font-medium tracking-wide disabled:opacity-40"
            >
              {loading ? 'Opening secure payment...' : needsCode && !codeSent ? 'Email me a code' : 'Reserve & Pay'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
