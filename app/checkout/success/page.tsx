import type { Metadata } from 'next'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { GUEST_COOKIE, parseGuestId } from '@/lib/checkout/guest'
import { getPaymentResult } from '@/lib/checkout/payment-result'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'Your booking | NAVO Marine Technologies',
  robots: { index: false },
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const [session, params, cookieStore] = await Promise.all([auth(), searchParams, cookies()])
  const sessionId = typeof params.session_id === 'string' ? params.session_id : null

  // Packages, purchases and invoices still arrive without a session id.
  if (!sessionId && !session?.user) {
    redirect('/login')
  }

  const result = sessionId
    ? await getPaymentResult(sessionId, {
        userId: session?.user?.id ?? null,
        guestId: parseGuestId(cookieStore.get(GUEST_COOKIE)?.value),
      })
    : { state: 'paid' as const, email: session?.user?.email ?? null }

  return (
    <div className="flex min-h-screen flex-col bg-navy-900">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-10 backdrop-blur-sm">
          {result.state === 'paid' && (
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-marine-500/20 text-marine-400">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
          <h1 className="font-heading text-2xl font-semibold text-white">
            {result.state === 'paid' && 'Payment received. You are booked.'}
            {result.state === 'unpaid' && 'Payment not finished'}
            {result.state === 'unknown' && 'We could not check your payment'}
          </h1>
          <p className="mt-3 text-sm text-white/80">
            {result.state === 'paid' &&
              (result.email ? (
                <>
                  We will email your confirmation to{' '}
                  <span className="break-words text-white">{result.email}</span>. Wrong address? Contact us
                  and we will fix it.
                </>
              ) : (
                'We will email your confirmation to the address you gave when you paid.'
              ))}
            {result.state === 'unpaid' && 'You have not been charged. You can go back and try again.'}
            {result.state === 'unknown' &&
              'Please do not pay again yet. Look for a confirmation email, or contact us and we will check.'}
          </p>
          <p className="mt-2 text-sm text-white/70">
            Questions? Email{' '}
            <a href="mailto:info@navomarine.com" className="text-marine-300 underline">
              info@navomarine.com
            </a>{' '}
            or call 619-288-9746.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <Link href="/" className="glass-btn glass-btn-primary px-6 py-3 text-sm font-medium">
              Back to home
            </Link>
            <Link href="/reserve" className="glass-btn glass-btn-ghost px-6 py-3 text-sm font-medium">
              {result.state === 'paid' ? 'Make another booking' : 'Back to reservations'}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
