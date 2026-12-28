import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { listPackageProducts } from '@/lib/db/packages'
import { PackagesUI } from './PackagesUI'

export const metadata: Metadata = {
  title: 'Race management packages | NAVO Marine Technologies',
  description: 'Book race committee equipment and race management by the day.',
}

// Package catalog is admin-managed — render per request, never prerender
export const dynamic = 'force-dynamic'

export default async function PackagesPage() {
  const products = await listPackageProducts()

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col items-center bg-navy-900 px-6 pb-16 pt-28">
        <div className="w-full max-w-4xl text-center mb-10">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Race management packages
          </h1>
          <p className="mt-4 text-lg text-white/70">
            Book race committee equipment and race management by the day.
          </p>
          <p className="mt-2 text-base text-white/85">
            Not sure which one fits?{' '}
            <Link
              href="/regattas#request"
              className="inline-flex min-h-11 items-center text-marine-300 underline underline-offset-4 hover:text-white"
            >
              Send us your regatta details
            </Link>
          </p>
        </div>
        <Suspense fallback={null}>
          <PackagesUI products={products} />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
