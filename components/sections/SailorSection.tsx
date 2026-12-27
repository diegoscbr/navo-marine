import Image from 'next/image'
import { Button } from '@/components/ui/Button'

/** The sailor path: rent for one event or buy a unit. */
export function SailorSection() {
  return (
    <section aria-labelledby="sailors" className="py-16">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 md:grid-cols-[2fr_3fr] md:items-center">
        <Image
          src="/products/atlas2/start-mode.png"
          alt="Vakaros Atlas 2 showing the start screen"
          width={600}
          height={600}
          sizes="(min-width: 768px) 380px, 240px"
          className="mx-auto h-auto w-60 md:w-full"
        />
        <div>
          <h2 id="sailors" className="font-heading text-3xl font-semibold text-white sm:text-4xl">
            Racing with an Atlas 2
          </h2>
          <p className="mt-4 text-lg text-white/85">
            The Atlas 2 shows a start countdown, your heading and the distance to the starting line.
            Use it to practice starts and to spot wind shifts.
          </p>
          <p className="mt-4 text-base text-white/85">
            Your class decides which of these you can use in a race.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button variant="ghost" href="/reserve">
              Rent for an event
            </Button>
            <Button variant="ghost" href="/products/atlas-2">
              Buy an Atlas 2
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
