import { StartLineIllustration } from '@/components/sections/StartLineIllustration'

const STAGES = [
  {
    title: 'Before the event',
    summary: 'You send the class, dates and fleet size. Sailors book units on our site.',
    steps: [
      'You send us the class, dates, venue and fleet size.',
      'We add your regatta to our booking page. You print the link in your notice of race.',
      'Sailors who need an Atlas 2 book one with their sail number.',
    ],
  },
  {
    title: 'On race day',
    summary: 'The race committee sees who started early on a tablet, right after the start.',
    steps: [
      'An Atlas 2 at each end of the starting line sends the position of the line to every boat.',
      'Right after the start, early boats appear on the race committee tablet. Each unit also tells its own sailor.',
      'Families and coaches follow the race on a live map.',
    ],
  },
  {
    title: 'After racing',
    summary: 'Sailors and coaches replay each race. Sailors return the rental units.',
    steps: [
      'RaceSense can score boats as they cross the finish line.',
      'Sailors and coaches replay each race.',
      'Sailors return the rental units.',
    ],
  },
]

/** The regatta in order: before, during, after. `detailed` lists every step. */
export function RegattaTimeline({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-12 md:grid-cols-[3fr_2fr] md:items-start">
      <div>
        <ol className="space-y-8 border-l border-white/20 pl-6">
          {STAGES.map((stage) => (
            <li key={stage.title}>
              <h3 className="font-heading text-2xl font-semibold text-white">{stage.title}</h3>
              {detailed ? (
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-base text-white/85">
                  {stage.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-base text-white/85">{stage.summary}</p>
              )}
            </li>
          ))}
        </ol>
        {detailed && (
          <a
            href="https://www.vakaros.com/pages/racesense"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center text-base text-marine-300 underline underline-offset-4 hover:text-white"
          >
            How Vakaros describes RaceSense
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
      <StartLineIllustration />
    </div>
  )
}
