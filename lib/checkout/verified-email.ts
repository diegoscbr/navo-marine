// EXPERIMENT ONLY (option B). Removed after the comparison.
import { createHmac, randomInt } from 'crypto'
import type { NextRequest } from 'next/server'

export const GUEST_MODE = process.env.NEXT_PUBLIC_GUEST_MODE === 'verified' ? 'verified' : 'stripe'
export const VERIFIED_COOKIE = 'navo_verified'
const g = globalThis as unknown as { codes?: Map<string, { code: string; exp: number; tries: number }> }
export const codes = (g.codes ??= new Map())
const mac = (v: string) => createHmac('sha256', process.env.AUTH_SECRET!).update(v).digest('hex')

export function newCode(email: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  codes.set(email, { code, exp: Date.now() + 600_000, tries: 0 })
  return code
}
export function checkCode(email: string, code: string) {
  const e = codes.get(email)
  if (!e || e.exp < Date.now() || ++e.tries > 5) return false
  if (e.code !== code) return false
  codes.delete(email)
  return true
}
export const sign = (email: string) => `${Buffer.from(email).toString('base64url')}.${mac(email)}`
export function readVerifiedEmail(req: NextRequest): string | null {
  if (GUEST_MODE !== 'verified') return null
  const [b, m] = (req.cookies.get(VERIFIED_COOKIE)?.value ?? '').split('.')
  if (!b || !m) return null
  const email = Buffer.from(b, 'base64url').toString()
  return mac(email) === m ? email : null
}
