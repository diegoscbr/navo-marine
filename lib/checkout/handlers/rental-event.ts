import { supabaseAdmin } from '@/lib/db/client'
import { stripe } from '@/lib/stripe/client'
import { WORLDWIDE_SHIPPING_COUNTRIES } from '@/lib/stripe/shipping-countries'
import { getEventProduct, getEventPricing } from '@/lib/db/events'
import { getFleetAvailability } from '@/lib/db/fleet'
import { daysBetween } from '@/lib/utils/dates'
import {
  MAX_UNPAID_GUEST_HOLDS,
  anyNetworkPattern,
  countUnpaidGuestHolds,
} from '@/lib/checkout/guest'
import { encodeSelection } from '@/lib/checkout/state-codec'
import { releaseJustCreated, resumeOrReleaseUnpaid } from '@/lib/checkout/unpaid-booking'
import { sendEmail } from '@/lib/email/gmail'
import { bookingPending } from '@/lib/email/templates'

type RentalEventInput = {
  event_id: string
  product_id: string
  sail_number: string
  extra_days: number
}

type Session = {
  user: {
    id?: string | null
    email?: string | null
  }
}

type HandlerResult = {
  status: number
  body: Record<string, unknown>
}

const MAX_LAST_UNIT_ATTEMPTS = 4

export async function handleRentalEvent(
  input: RentalEventInput,
  session: Session,
  baseUrl: string,
  attempt = 1,
): Promise<HandlerResult> {
  const { event_id, product_id, extra_days } = input
  const sail_number = input.sail_number.trim()
  const userId = session.user.id ?? ''
  // Guests have no email yet. Stripe collects it and the webhook stores it.
  const email = session.user.email ?? null

  // 1. Look up event product and event pricing in parallel
  const [eventProduct, event] = await Promise.all([
    getEventProduct(event_id, product_id),
    getEventPricing(event_id),
  ])
  if (!eventProduct) {
    return { status: 404, body: { error: 'Event product not found' } }
  }
  // The event's dates scope the fleet check, so we cannot proceed without them.
  if (!event) {
    return { status: 404, body: { error: 'Event not found' } }
  }

  // 2. Compute total price
  // Use per-day pricing from the event-product allocation when present; fall back to the flat fee.
  let totalCents: number
  if (eventProduct.rental_price_per_day_cents != null) {
    const eventDays = daysBetween(event.start_date, event.end_date)
    totalCents = eventProduct.rental_price_per_day_cents * (eventDays + extra_days)
  } else {
    totalCents = eventProduct.rental_price_cents
  }

  // 3. $0 rentals skip Stripe, so nothing would prove who is asking or collect an email.
  if (totalCents === 0 && !email) {
    return { status: 401, body: { error: 'Please sign in to reserve this event.' } }
  }

  // 4. Back from a cancelled payment? Reuse or release that booking before counting units.
  if (userId && totalCents > 0) {
    const isGuest = userId.startsWith('guest:')
    const existing = await resumeOrReleaseUnpaid(isGuest ? anyNetworkPattern(userId) : userId, event_id, {
      sail_number,
      extra_days,
      total_cents: totalCents,
    })
    if (existing) {
      return { status: 200, body: { url: existing.url, reservation_id: existing.reservationId } }
    }
    if (isGuest && (await countUnpaidGuestHolds(userId)) >= MAX_UNPAID_GUEST_HOLDS) {
      return {
        status: 429,
        body: { error: 'Too many unpaid bookings from your network. Finish one, or call 619-288-9746.' },
      }
    }
  }

  // 5. Check availability against the physical fleet.
  // Capacity is the number of serviceable units, not eventProduct.capacity — that
  // column is display-only, so adding or retiring a unit is what moves this number.
  // Holds from any overlapping event or package count too, so two events running
  // on the same dates cannot each sell the whole fleet.
  const availability = await getFleetAvailability(product_id, event.start_date, event.end_date)
  if (!availability.available) {
    return {
      status: 409,
      body: { error: 'Sold out. No units remain.', availability },
    }
  }

  // 6. If $0 rental, skip Stripe — register directly
  if (totalCents === 0) {
    const { data: reservation, error: insertError } = await supabaseAdmin
      .from('reservations')
      .insert({
        reservation_type: 'rental_event',
        product_id,
        event_id,
        start_date: event?.start_date ?? null,
        end_date: event?.end_date ?? null,
        user_id: userId,
        customer_email: email ?? '',
        sail_number,
        status: 'reserved_paid',
        stripe_checkout_session_id: null,
        total_cents: 0,
        extra_days,
        late_fee_applied: false,
        late_fee_cents: 0,
        expires_at: null,
      })
      .select('id, status')
      .single()

    if (insertError) {
      console.error('Reservation insert failed:', insertError)
      return { status: 500, body: { error: 'Failed to create reservation' } }
    }

    const reservationId = (reservation as { id: string }).id

    const pendingEmail = bookingPending({
      to: email ?? '',
      reservationId,
      productName: 'Atlas 2 Rental',
      startDate: event?.start_date ?? null,
      endDate: event?.end_date ?? null,
      totalCents: 0,
    })
    void sendEmail(pendingEmail.to, pendingEmail.subject, pendingEmail.html)
      .catch((err) => console.error('[email] bookingPending (rental-event) failed:', err))

    return {
      status: 200,
      body: {
        url: `${baseUrl}/checkout/success`,
        reservation_id: reservationId,
      },
    }
  }

  // 7. Create Stripe Checkout session (do this before any DB write)
  let stripeSession: { id: string; url: string | null }
  try {
    stripeSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      // Worldwide, never US-only (a US-only list blocked intl customers from paying).
      // Owner reviews each rental's address and refunds manually if shipping isn't viable.
      shipping_address_collection: { allowed_countries: [...WORLDWIDE_SHIPPING_COUNTRIES] },
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: totalCents,
            product_data: {
              name: 'Atlas 2 rental, event',
              description: `Sail #${sail_number}`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        reservation_type: 'rental_event',
        product_id,
        event_id,
        sail_number,
        extra_days: String(extra_days),
        user_id: userId,
        customer_email: email ?? '',
      },
      customer_email: email ?? undefined,
      // Stripe fills in the placeholder. The page uses it to check the payment.
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/reserve?checkout=cancelled&${encodeSelection({
        reservation_type: 'rental_event',
        product_id,
        event_id,
        sail_number,
        extra_days,
      })}`,
    })
  } catch (err) {
    console.error('Stripe session creation failed:', err)
    return {
      status: 503,
      body: { error: 'Payment service unavailable. Please try again.' },
    }
  }

  // 8. Insert reservation row
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

  const { data: reservation, error: insertError } = await supabaseAdmin
    .from('reservations')
    .insert({
      reservation_type: 'rental_event',
      product_id,
      event_id,
      start_date: event?.start_date ?? null,
      end_date: event?.end_date ?? null,
      user_id: userId,
      customer_email: email ?? '',
      sail_number,
      status: 'reserved_unpaid',
      stripe_checkout_session_id: stripeSession.id,
      total_cents: totalCents,
      extra_days,
      late_fee_applied: false,
      late_fee_cents: 0,
      expires_at: expiresAt,
    })
    .select('id, status, expires_at')
    .single()

  if (insertError) {
    console.error('Reservation insert failed:', insertError)
    return { status: 500, body: { error: 'Failed to create reservation' } }
  }

  const reservationId = (reservation as { id: string }).id

  // 9. Look again now that our booking is saved. Two people can both pass step 5 and
  // take the last unit. Whoever saves second always sees both, so it is never sold
  // twice. In a dead heat both step back, so wait a random moment and try again.
  const recheck = await getFleetAvailability(product_id, event.start_date, event.end_date)
  if (recheck.reserved > recheck.capacity) {
    await releaseJustCreated({
      id: reservationId,
      stripe_checkout_session_id: stripeSession.id,
      unit_id: null,
      user_id: userId,
    })
    if (attempt < MAX_LAST_UNIT_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, Math.random() * 500))
      return handleRentalEvent(input, session, baseUrl, attempt + 1)
    }
    return {
      status: 409,
      body: { error: 'Someone else is booking the last unit. Please try again in a minute.' },
    }
  }

  // Only a signed-in address is proven. Emailing an unproven one before payment would
  // let anyone use this form to send mail to strangers.
  if (email) {
    const pendingEmail = bookingPending({
      to: email,
      reservationId,
      productName: 'Atlas 2 Rental',
      startDate: event?.start_date ?? null,
      endDate: event?.end_date ?? null,
      totalCents,
    })
    void sendEmail(pendingEmail.to, pendingEmail.subject, pendingEmail.html)
      .catch((err) => console.error('[email] bookingPending (rental-event) failed:', err))
  }

  return {
    status: 200,
    body: {
      url: stripeSession.url,
      reservation_id: reservationId,
    },
  }
}
