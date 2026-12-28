'use client'

import dynamic from 'next/dynamic'
import { useHeroMotion } from './HeroMotion'

const GradientASCII = dynamic(() => import('./GradientASCII'), { ssr: false })

/**
 * React Bits "Atmosphere" preset, which is the component's defaults.
 * Phones draw at normal resolution to save battery.
 */
export function HeroAscii() {
  const { ready, phone, paused } = useHeroMotion()
  if (!ready) return null

  return (
    // Raised on phones, so the light ends above the headline
    <div className="absolute inset-x-0 -top-4 bottom-28 md:inset-0 [&_canvas]:!opacity-100">
      <GradientASCII paused={paused} maxFps={30} dpr={phone ? 1 : undefined} />
    </div>
  )
}
