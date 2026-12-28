import { stripe } from '@/lib/stripe/client'
import { supabaseAdmin } from '@/lib/db/client'
import { cancelExpiredHold, type ExpiringHold } from '@/lib/cron/reservation-lifecycle'

type UnpaidRow = ExpiringHold & {
  sail_number: string | null
  extra_days: number | null
  total_cents: number
}

type Wanted = { sail_number: string; extra_days: number; total_cents: number }

/**
 * Someone who backs out of Stripe still holds a unit for 24 hours. Without this,
 * their second try takes a second unit, or finds the last one "sold out" because
 * of their own first try.
 *
 * Same details: returns the payment page they already have.
 * Changed details: closes the old payment page, frees the unit, returns null.
 */
export async function resumeOrReleaseUnpaid(
  ownerPattern: string,
  eventId: string,
  wanted: Wanted,
): Promise<{ url: string; reservationId: string } | null> {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .select('id, stripe_checkout_session_id, unit_id, user_id, sail_number, extra_days, total_cents')
    .like('user_id', ownerPattern)
    .eq('event_id', eventId)
    .eq('status', 'reserved_unpaid')
    .gt('expires_at', new Date().toISOString())

  if (error) throw new Error(`resumeOrReleaseUnpaid: ${error.message}`)

  for (const row of (data ?? []) as UnpaidRow[]) {
    if (!row.stripe_checkout_session_id) continue
    try {
      const session = await stripe.checkout.sessions.retrieve(row.stripe_checkout_session_id)
      // Completed but not yet marked paid: the webhook is on its way. Not ours to touch.
      if (session.status !== 'open') continue

      const same =
        row.sail_number === wanted.sail_number &&
        (row.extra_days ?? 0) === wanted.extra_days &&
        row.total_cents === wanted.total_cents
      if (same && session.url) return { url: session.url, reservationId: row.id }

      // Close the payment page first. If that fails, they may be paying right now,
      // so keep the unit.
      await stripe.checkout.sessions.expire(row.stripe_checkout_session_id)
      await cancelExpiredHold(row)
    } catch (err) {
      console.error(`[checkout] could not resume or release reservationId=${row.id}`, err)
    }
  }
  return null
}

/**
 * Undo a booking we just made because somebody else got the last unit first.
 * The customer never saw this payment page, so nobody can be paying on it.
 */
export async function releaseJustCreated(hold: ExpiringHold): Promise<void> {
  try {
    if (hold.stripe_checkout_session_id) {
      await stripe.checkout.sessions.expire(hold.stripe_checkout_session_id)
    }
    await cancelExpiredHold(hold)
  } catch (err) {
    // The hourly sweep will release it after 24 hours.
    console.error(`[checkout] could not release reservationId=${hold.id}`, err)
  }
}
