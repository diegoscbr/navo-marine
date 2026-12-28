// EXPERIMENT ONLY (option B). Removed after the comparison.
import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email/gmail'
import { checkCode, newCode, sign, VERIFIED_COOKIE } from '@/lib/checkout/verified-email'

export async function POST(req: NextRequest) {
  const { email, code } = (await req.json()) as { email?: string; code?: string }
  const to = email?.trim().toLowerCase() ?? ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return NextResponse.json({ error: 'Enter a valid email' }, { status: 400 })
  }
  if (!code) {
    await sendEmail(to, 'Your NAVO code', `<p>Your code is ${newCode(to)}</p>`)
    return NextResponse.json({ sent: true })
  }
  if (!checkCode(to, code)) return NextResponse.json({ error: 'That code is wrong or expired' }, { status: 400 })
  const res = NextResponse.json({ verified: true })
  res.cookies.set(VERIFIED_COOKIE, sign(to), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 3600 })
  return res
}
