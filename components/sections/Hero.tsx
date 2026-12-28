import Image from 'next/image'
import { HeroAscii } from '@/components/backgrounds/HeroAscii'
import { Button } from '@/components/ui/Button'

/**
 * Fills the space its flex column parent leaves. See app/page.tsx.
 * The light sits at the top, so the text stays in the dark lower part.
 */
export function Hero() {
  return (
    <section className="relative flex flex-1 items-end overflow-hidden bg-navy-900">
      {/* Darkened race photo, left of the text. Smaller screens have no room beside the text, so they skip it. */}
      <div aria-hidden="true" className="absolute inset-0 hidden lg:block">
        <Image
          src="/photos/optimist-navy.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[left_35%]"
        />
        <div className="absolute inset-0 bg-navy-900/35" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_34%_55%_at_50%_78%,rgba(11,31,42,0.9),rgba(11,31,42,0.75)_60%,transparent)]" />
      </div>
      <HeroAscii />

      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-3xl px-6 pb-12 pt-28 md:pb-14 md:pt-32 text-center">
        <div className="relative mx-auto mb-7 w-fit md:mb-8">
          {/* Deep blue behind the logo, so white stays visible on the brightest light */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-32 -inset-y-20 lg:opacity-45 bg-[radial-gradient(closest-side,rgba(10,30,120,0.92),rgba(10,30,120,0.72)_50%,transparent)]"
          />
          <Image
            src="/logos/navo-white.png"
            alt="NAVO Marine Technologies"
            width={900}
            height={786}
            sizes="(min-width: 768px) 260px, 180px"
            priority
            className="relative h-32 w-auto md:h-44"
          />
        </div>
        <h1 className="relative font-heading text-[2.5rem] font-semibold leading-tight text-white [text-wrap:balance] md:text-6xl">
          Race technology for your regatta
        </h1>
        <p className="relative mt-4 text-lg text-white/85 [text-wrap:balance]">
          NAVO Marine supplies and supports Vakaros RaceSense for clubs and classes. It shows who
          started early, so the race committee can recall one boat instead of the whole fleet.
        </p>
        <div className="pointer-events-auto relative mt-6 flex flex-wrap justify-center gap-3 md:gap-4">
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
