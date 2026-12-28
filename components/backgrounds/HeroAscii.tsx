'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const GradientASCII = dynamic(() => import('./GradientASCII'), { ssr: false })

/**
 * React Bits "Atmosphere" preset, which is the component's defaults.
 * Loads after the page has painted and gone idle. Runs until the visitor pauses it.
 * Phones draw at normal resolution to save battery.
 */
export function HeroAscii() {
  const [ready, setReady] = useState(false)
  const [width, setWidth] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const start = () => {
      setWidth(window.innerWidth)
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
          dpr={width < 768 ? 1 : undefined}
          // Softer where the race photo sits behind it. See Hero.tsx.
          gradientOpacity={width >= 1024 ? 0.4 : undefined}
          glyphOpacity={width >= 1024 ? 0.6 : undefined}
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
