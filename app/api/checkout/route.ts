// app/api/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import {
  GUEST_COOKIE,
  GUEST_COOKIE_MAX_AGE_SECONDS,
  guestUserId,
  networkHash,
  parseGuestId,
} from '@/lib/checkout/guest'
import { GUEST_MODE, readVerifiedEmail } from '@/lib/checkout/verified-email'
import { handleRentalEvent } from '@/lib/checkout/handlers/rental-event'
import { handleRentalCustom } from '@/lib/checkout/handlers/rental-custom'
import { handleRegattaPackage } from '@/lib/checkout/handlers/regatta-package'
import { handlePurchase } from '@/lib/checkout/handlers/purchase'

type CheckoutBody = {
  reservation_type: string
  product_id?: string
  event_id?: string
  date_window_id?: string
  sail_number?: string
  extra_days?: number
  start_date?: string
  end_date?: string
  quantity?: number
  warranty_selected?: boolean
}

// IMPORTANT: 'purchase' must remain here — existing product purchase flow uses it.
// Removing it would be a regression. The plan adds 'regatta_package'; all four are valid.
const VALID_TYPES = ['rental_event', 'rental_custom', 'purchase', 'regatta_package'] as const

export async function POST(req: NextRequest) {
  let body: Partial<CheckoutBody>
  try {
    body = (await req.json()) as Partial<CheckoutBody>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  // 1. Auth. Only event rentals on /reserve are open to guests.
  const session = await auth()
  const verifiedEmail = session?.user ? null : readVerifiedEmail(req)
  const guestId = session?.user ? null : (parseGuestId(req.cookies.get(GUEST_COOKIE)?.value) ?? crypto.randomUUID())

  if (!session?.user && body.reservation_type !== 'rental_event') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!session?.user && GUEST_MODE === 'verified' && !verifiedEmail) {
    return NextResponse.json({ error: 'Verify your email first' }, { status: 401 })
  }

  // Never accept an email from the request body: signed-in customers use their
  // session address, and guests type theirs on Stripe's page.
  const authedSession = session?.user
    ? { user: { id: session.user.id ?? null, email: session.user.email ?? null } }
    : { user: { id: guestUserId(networkHash(req.headers), guestId!), email: verifiedEmail } }

  // 2. Common validation
  if (!body.reservation_type || !VALID_TYPES.includes(body.reservation_type as typeof VALID_TYPES[number])) {
    return NextResponse.json(
      { error: 'reservation_type must be one of: rental_event, rental_custom, purchase, regatta_package' },
      { status: 400 },
    )
  }

  if (!body.product_id) {
    return NextResponse.json({ error: 'product_id is required' }, { status: 400 })
  }

  const baseUrl = req.nextUrl.origin

  // 3. Type-specific validation + dispatch
  if (body.reservation_type === 'rental_event') {
    if (!body.event_id) {
      return NextResponse.json({ error: 'event_id is required for rental_event' }, { status: 400 })
    }
    if (!body.sail_number?.trim()) {
      return NextResponse.json({ error: 'sail_number is required for rentals' }, { status: 400 })
    }
    const rawExtraDays = Number(body.extra_days ?? 0)
    if (rawExtraDays < 0 || rawExtraDays > 14 || !Number.isInteger(rawExtraDays)) {
      return NextResponse.json({ error: 'extra_days must be an integer between 0 and 14' }, { status: 400 })
    }
    const result = await handleRentalEvent(
      { event_id: body.event_id, product_id: body.product_id, sail_number: body.sail_number, extra_days: rawExtraDays },
      authedSession,
      baseUrl,
    )
    const res = NextResponse.json(result.body, { status: result.status })
    if (guestId && result.status === 200) {
      res.cookies.set(GUEST_COOKIE, guestId, {
        httpOnly: true,
        sameSite: 'lax', // must survive the redirect back from Stripe
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: GUEST_COOKIE_MAX_AGE_SECONDS,
      })
    }
    return res
  }

  if (body.reservation_type === 'rental_custom') {
    if (!body.date_window_id) {
      return NextResponse.json({ error: 'date_window_id is required for rental_custom' }, { status: 400 })
    }
    if (!body.sail_number?.trim()) {
      return NextResponse.json({ error: 'sail_number is required for rentals' }, { status: 400 })
    }
    const rawExtraDaysCustom = Number(body.extra_days ?? 0)
    if (rawExtraDaysCustom < 0 || rawExtraDaysCustom > 14 || !Number.isInteger(rawExtraDaysCustom)) {
      return NextResponse.json({ error: 'extra_days must be an integer between 0 and 14' }, { status: 400 })
    }
    const result = await handleRentalCustom(
      { date_window_id: body.date_window_id, product_id: body.product_id, sail_number: body.sail_number, extra_days: rawExtraDaysCustom },
      authedSession,
      baseUrl,
    )
    return NextResponse.json(result.body, { status: result.status })
  }

  if (body.reservation_type === 'regatta_package') {
    if (!body.start_date) {
      return NextResponse.json({ error: 'start_date is required for regatta_package' }, { status: 400 })
    }
    if (!body.end_date) {
      return NextResponse.json({ error: 'end_date is required for regatta_package' }, { status: 400 })
    }

    const result = await handleRegattaPackage(
      { product_id: body.product_id, start_date: body.start_date, end_date: body.end_date },
      authedSession,
      baseUrl,
    )
    return NextResponse.json(result.body, { status: result.status })
  }

  // 'purchase' type
  const rawQuantity = Number(body.quantity ?? 1)
  if (!Number.isInteger(rawQuantity) || rawQuantity < 1 || rawQuantity > 8) {
    return NextResponse.json({ error: 'quantity must be an integer between 1 and 8' }, { status: 400 })
  }
  const result = await handlePurchase(
    {
      product_id: body.product_id,
      quantity: rawQuantity,
      warranty_selected: body.warranty_selected ?? false,
    },
    authedSession,
    baseUrl,
  )
  return NextResponse.json(result.body, { status: result.status })
}
