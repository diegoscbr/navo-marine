import { HeroAscii } from '@/components/backgrounds/HeroAscii'
import { Button } from '@/components/ui/Button'

/**
 * Fills the space its flex column parent leaves. See app/page.tsx.
 * The light sits at the top, so the text stays in the dark lower part.
 */
export function Hero() {
  return (
    <section className="relative mt-24 flex flex-1 items-end overflow-hidden bg-navy-900">
      <HeroAscii />

      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-3xl px-6 pb-12 pt-36 md:pb-14 md:pt-52 text-center">
        <h1 className="font-heading text-[2.5rem] font-semibold leading-tight text-white [text-wrap:balance] md:text-6xl">
          Race technology for your regatta
        </h1>
        <p className="mt-4 text-lg text-white/85 [text-wrap:balance]">
          NAVO Marine supplies and supports Vakaros RaceSense for clubs and classes. It shows who
          started early, so the race committee can recall one boat instead of the whole fleet.
        </p>
        <div className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-3 md:gap-4">
          <Button variant="primary" href="/regattas" className="max-md:px-4">
            Plan your regatta
          </Button>
          <Button variant="ghost" href="/reserve" className="bg-navy-900/80 max-md:px-4">
            Rent an Atlas 2
          </Button>
        </div>
      </div>
    </section>
  )
}
