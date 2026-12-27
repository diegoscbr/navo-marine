import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Hero } from '@/components/sections/Hero'
import { EvidenceStrip } from '@/components/sections/EvidenceStrip'
import { AuthorityStrip } from '@/components/sections/AuthorityStrip'
import { UsedBy } from '@/components/sections/UsedBy'
import { VakarosSection } from '@/components/sections/VakarosSection'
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
        <AuthorityStrip />
        <UsedBy />
        <VakarosSection />
      </main>
      <Footer />
    </>
  )
}
