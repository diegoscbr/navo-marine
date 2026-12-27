import Image from 'next/image'
import { HeroAscii } from '@/components/backgrounds/HeroAscii'
import { Button } from '@/components/ui/Button'

/** Fills the space its flex column parent leaves. See app/page.tsx. */
export function Hero() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden bg-gradient-to-b from-navy-800 to-navy-900">
      <HeroAscii />

      <div className="relative z-10 mx-auto grid w-full max-w-5xl gap-12 px-6 pb-12 pt-32 md:grid-cols-[3fr_2fr] md:items-center">
        <div>
          <h1 className="font-heading text-[2.5rem] font-semibold leading-tight text-white [text-wrap:balance] md:text-6xl">
            Race technology for your regatta
          </h1>
          <p className="mt-6 text-lg text-white/85">
            NAVO Marine supplies and supports Vakaros RaceSense for clubs and classes. It shows who
            started early, so the race committee can recall one boat instead of the whole fleet.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button variant="primary" href="/regattas">
              Plan your regatta
            </Button>
            <Button variant="ghost" href="/reserve" className="bg-navy-900/80">
              Rent an Atlas 2
            </Button>
          </div>
        </div>

        <figure className="hidden md:block">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/[0.08]">
            <Image
              src="/photos/j70-worlds-2024.jpg"
              alt="J/70 fleet racing downwind"
              fill
              sizes="(min-width: 1024px) 400px, 40vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 text-xs text-white/85">
            J/70 World Championship 2024. Photo: Hannah Lee Noll.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
