import { createHmac } from 'crypto'
import { supabaseAdmin } from '@/lib/db/client'

/**
 * Guest identity for /reserve.
 *
 * A guest has no account, so we give their browser a random id in an httpOnly
 * cookie. It is stored on the reservation as `guest:<network hash>:<guest id>`:
 *   - the guest id lets the same browser come back to its own unpaid booking
 *   - the network hash lets us limit unpaid holds without storing an IP address
 *
 * The id is random and never shown, so knowing an email or a sail number is not
 * enough to reach somebody else's booking.
 */
export const GUEST_COOKIE = 'navo_guest'
export const GUEST_COOKIE_MAX_AGE_SECONDS = 24 * 60 * 60

/** Unpaid bookings one network may hold at once. Clubs share wifi, so not 1. */
export const MAX_UNPAID_GUEST_HOLDS = 5

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export function parseGuestId(value: string | undefined): string | null {
  return value && UUID.test(value) ? value : null
}

/** Vercel overwrites x-forwarded-for, so a visitor cannot forge it in production. */
export function networkHash(headers: Headers): string {
  const ip = headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  return createHmac('sha256', process.env.AUTH_SECRET ?? '')
    .update(ip)
    .digest('hex')
    .slice(0, 16)
}

export function guestUserId(network: string, guestId: string): string {
  return `guest:${network}:${guestId}`
}

export function isGuestOwner(userId: string | undefined, guestId: string | null): boolean {
  return !!userId && !!guestId && userId.startsWith('guest:') && userId.endsWith(`:${guestId}`)
}

/** A guest's network can change between tries (wifi to mobile), so match on the id alone. */
export function anyNetworkPattern(userId: string): string {
  return `guest:%:${userId.split(':')[2]}`
}

/** Unpaid holds from the same network as this guest. */
export async function countUnpaidGuestHolds(userId: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('reservations')
    .select('id', { count: 'exact', head: true })
    .like('user_id', `guest:${userId.split(':')[1]}:%`)
    .eq('status', 'reserved_unpaid')
    .gt('expires_at', new Date().toISOString())

  if (error) throw new Error(`countUnpaidGuestHolds: ${error.message}`)
  return count ?? 0
}
