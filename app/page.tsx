import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { AuthorityStrip } from '@/components/sections/AuthorityStrip'
import { EvidenceStrip } from '@/components/sections/EvidenceStrip'
import { Hero } from '@/components/sections/Hero'
import { HowlerProof } from '@/components/sections/HowlerProof'
import { RegattaTimeline } from '@/components/sections/RegattaTimeline'
import { SailorSection } from '@/components/sections/SailorSection'
import { UsedBy } from '@/components/sections/UsedBy'
import { Button } from '@/components/ui/Button'
import { publishedEvents } from '@/lib/evidence/events'

// Rebuild daily so an upcoming event drops off once its last day has passed.
export const revalidate = 86400

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero and event band share the first screen */}
        <div className="flex min-h-svh flex-col">
          <Hero />
          <EvidenceStrip events={publishedEvents()} />
        </div>

        <section aria-labelledby="how" className="border-t border-white/10 py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2 id="how" className="mb-8 font-heading text-3xl font-semibold text-white sm:text-4xl">
              How a regatta runs with NAVO
            </h2>
            <RegattaTimeline />
            <div className="mt-8 flex flex-wrap gap-4">
              <Button variant="primary" href="/regattas">
                See each step
              </Button>
              <Button variant="ghost" href="/packages">
                See prices and book
              </Button>
            </div>
          </div>
        </section>

        <HowlerProof />
        <SailorSection />
        <AuthorityStrip />
        <UsedBy />
      </main>
      <Footer />
    </>
  )
}
