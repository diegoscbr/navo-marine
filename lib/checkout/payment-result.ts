import { stripe } from '@/lib/stripe/client'
import { isGuestOwner } from './guest'

export type PaymentResult =
  | { state: 'paid'; email: string | null }
  | { state: 'unpaid' }
  | { state: 'unknown' }

/**
 * Asks Stripe, not our database, whether the payment went through. The webhook
 * can arrive after the customer does, and "not found yet" would alarm someone
 * who has just paid.
 *
 * The email is only returned to the browser or account that made the booking,
 * because a success link can be shared or left in a browser history.
 */
export async function getPaymentResult(
  sessionId: string,
  viewer: { userId: string | null; guestId: string | null },
): Promise<PaymentResult> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return { state: 'unknown' }
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (session.payment_status === 'unpaid') return { state: 'unpaid' }

    const owner = session.metadata?.user_id
    const isOwner = isGuestOwner(owner, viewer.guestId) || (!!viewer.userId && viewer.userId === owner)
    return {
      state: 'paid',
      email: isOwner ? (session.customer_details?.email ?? session.customer_email ?? null) : null,
    }
  } catch (err) {
    console.error('[checkout] could not read payment result', err)
    return { state: 'unknown' }
  }
}
