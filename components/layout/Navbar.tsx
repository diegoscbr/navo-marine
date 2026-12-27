'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { AccountMenu } from './AccountMenu'

const navLinks = [
  { label: 'Run a regatta', href: '/regattas' },
  { label: 'Rent Atlas 2', href: '/reserve' },
  { label: 'Buy Atlas 2', href: '/products/atlas-2' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // On the landing page the hero light shows behind the header until you scroll.
  const overHero = pathname === '/' && !scrolled && !mobileOpen

  return (
    <header
      className={`fixed top-0 z-50 w-full ${scrolled || mobileOpen ? 'bg-navy-900' : ''}`}
    >
      {/* Lets the hero light through while the links stay readable */}
      {overHero && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0A1E78]/80 via-[#0A1E78]/70 via-45% to-transparent"
        />
      )}
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-1">
        <Link href="/" className="flex items-center" aria-label="NAVO Marine Technologies home">
          <Image
            src="/logos/transparent_background_logo.png"
            alt=""
            aria-hidden={true}
            width={88}
            height={88}
            className={overHero ? 'brightness-0 invert' : ''}
            priority
          />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex items-center py-3 px-1 text-sm text-white underline-offset-4 hover:underline"
                aria-current={pathname === link.href ? 'page' : undefined}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop auth */}
        <div className="hidden md:flex items-center gap-3">
          {!session?.user ? (
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center text-sm text-white underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          ) : (
            <>
              {session.user.email?.endsWith('@navomarine.com') && (
                <Link
                  href="/admin"
                  className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Admin
                </Link>
              )}
              <AccountMenu
                name={session.user.name}
                email={session.user.email}
                image={session.user.image}
              />
            </>
          )}
        </div>

        {/* Mobile hamburger button */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex h-11 w-11 flex-col items-center justify-center rounded text-white/70 transition-colors hover:text-white"
        >
          <span className={`block h-0.5 w-5 bg-current transition-all duration-300 ${mobileOpen ? 'translate-y-1.5 rotate-45' : ''}`} />
          <span className={`block h-0.5 w-5 bg-current transition-all duration-300 ${mobileOpen ? 'opacity-0' : 'mt-1'}`} />
          <span className={`block h-0.5 w-5 bg-current transition-all duration-300 ${mobileOpen ? '-translate-y-1.5 -rotate-45' : 'mt-1'}`} />
        </button>
      </nav>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-navy-900/95 backdrop-blur-md px-6 pb-6 pt-2">
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 px-2 text-base text-white/85 transition-colors hover:text-white"
                  aria-current={pathname === link.href ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-white/10 pt-4">
            {!session?.user ? (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block py-3 px-2 text-base text-white/85 transition-colors hover:text-white"
              >
                Sign in
              </Link>
            ) : (
              <>
                {session.user.email?.endsWith('@navomarine.com') && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 px-2 text-base text-white/85 transition-colors hover:text-white"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <p className="px-2 py-2 text-xs text-white/40">{session.user.email}</p>
                <button
                  type="button"
                  onClick={() => {
                    signOut({ callbackUrl: '/' })
                    setMobileOpen(false)
                  }}
                  className="block w-full text-left py-3 px-2 text-base text-white/85 transition-colors hover:text-white"
                >
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
