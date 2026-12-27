'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const GradientASCII = dynamic(() => import('./GradientASCII'), { ssr: false })

const COLORS = ['#0B1F2A', '#0F2C3F', '#1E6EFF', '#7AADFF']

/**
 * Loads after the page has painted and gone idle. Phones get one still frame.
 * Larger screens play for five seconds, then react only to the cursor.
 */
export function HeroAscii() {
  const [font, setFont] = useState<string | null>(null)
  const [phone, setPhone] = useState(false)

  useEffect(() => {
    const start = () => {
      setPhone(window.matchMedia('(max-width: 767px), (pointer: coarse)').matches)
      setFont(getComputedStyle(document.documentElement).getPropertyValue('--font-sansation'))
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(start, 1000)
    return () => clearTimeout(id)
  }, [])

  if (font === null) return null

  return (
    <div className="absolute inset-0">
      <GradientASCII
        colors={COLORS}
        shape="rise"
        scale={0.85}
        fontFamily={font || 'sans-serif'}
        dpr={1}
        cellSize={18}
        glow={0}
        grain={0}
        glyphOpacity={1}
        gradientOpacity={0.5}
        speed={0.5}
        still={phone}
        playSeconds={5}
        maxFps={24}
        clickEffect="none"
        intro={false}
      />
    </div>
  )
}
