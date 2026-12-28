'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const GradientASCII = dynamic(() => import('./GradientASCII'), { ssr: false })

// Brand blue at the lower edge to light blue at the top
const DIGIT_COLORS = ['#1E6EFF', '#7AADFF', '#A5D8FF']

/**
 * Moving digits in two tones of blue. Loads after the page has painted and gone idle.
 * Runs until the visitor pauses it. Phones draw at normal resolution to save battery.
 */
export function HeroAscii() {
  const [ready, setReady] = useState(false)
  const [phone, setPhone] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const start = () => {
      setPhone(window.innerWidth < 768)
      setReady(true)
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(start, 1000)
    return () => clearTimeout(id)
  }, [])

  if (!ready) return null

  return (
    <>
      {/* Raised on phones, so the light ends above the headline */}
      <div className="absolute inset-x-0 -top-4 bottom-28 md:inset-0 [&_canvas]:!opacity-100 mix-blend-screen">
        <GradientASCII
          paused={paused}
          maxFps={30}
          dpr={phone ? 1 : undefined}
          // Digits only, no color wash behind them, so the race photo stays clear
          colors={DIGIT_COLORS}
          gradientOpacity={0}
          glyphOpacity={1}
          glow={0.35}
          grain={0}
        />
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        className="absolute bottom-2 right-2 z-20 min-h-11 rounded-lg px-3 text-xs text-white/85 hover:text-white focus-visible:outline-2 focus-visible:outline-marine-300 motion-reduce:hidden"
      >
        {paused ? 'Play background' : 'Pause background'}
      </button>
    </>
  )
}
