'use client'

import { motion } from 'framer-motion'
import { SectionHeader } from '@/components/ui/SectionHeader'

const capabilities = [
  {
    title: 'Atlas 2 setup',
    description: 'We set up Vakaros Atlas 2 units for your boat and crew.',
    items: ['Atlas 2 integration', 'Instrument configuration', 'System tuning', 'Calibration'],
  },
  {
    title: 'Race management',
    description: 'We help clubs and classes manage regattas with Vakaros RaceSense.',
    items: [
      'Live fleet tracking',
      'Course analysis',
      'Officiating with race data',
      'Fleet coordination',
    ],
  },
  {
    title: 'Race data analysis',
    description: 'We study the race data together with the wind and current.',
    items: ['Post-race analysis', 'Performance modeling', 'Tactical breakdown', 'Custom dashboards'],
  },
]

export function CoreCapabilities() {
  return (
    <section id="capabilities" className="py-24 bg-navy-900">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader heading="What NAVO does" />

        <div className="grid gap-8 md:grid-cols-3">
          {capabilities.map((cap, i) => (
            <motion.div
              key={cap.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-xl border border-white/10 bg-navy-800/60 p-8"
            >
              <h3 className="font-heading mb-4 text-lg font-semibold text-white">{cap.title}</h3>
              <p className="mb-6 text-sm leading-relaxed text-white/75">{cap.description}</p>
              <ul className="space-y-2">
                {cap.items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-white/80">
                    <span className="h-1 w-4 rounded-full bg-marine-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
