import { LogoMark } from '@/components/ui/LogoMark'
import { USED_BY } from '@/lib/evidence/events'

/** Clubs that race on Vakaros. The same band appears on / and /about. */
export function UsedBy() {
  return (
    <section
      aria-labelledby="used-by"
      className="border-b border-white/10 bg-navy-800/50 py-6 md:py-8"
    >
      <div className="mx-auto max-w-7xl px-6 text-center">
        <h2
          id="used-by"
          className="text-xs font-medium uppercase tracking-widest text-white/70"
        >
          Used by
        </h2>
        <ul className="mt-3 flex flex-col items-center justify-center gap-8 md:flex-row md:gap-16">
          {USED_BY.map((club) => (
            <li key={club.id} className="flex flex-col items-center">
              <LogoMark logo={club.logo} />
              <p className="mt-2 font-heading text-lg font-semibold text-white">{club.name}</p>
              <p className="text-base text-white/85">{club.summary}</p>
              <a
                href={club.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm text-marine-300 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-marine-300"
              >
                {club.source.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
