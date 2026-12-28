'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const HeroMotionContext = createContext({ ready: false, phone: false, paused: false })

export const useHeroMotion = () => useContext(HeroMotionContext)

/**
 * Starts the hero animations after the page has painted and gone idle.
 * One button pauses all of them.
 */
export function HeroMotion({ children }: { children: ReactNode }) {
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

  return (
    <HeroMotionContext value={{ ready, phone, paused }}>
      {children}
      {ready && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="absolute bottom-2 right-2 z-20 min-h-11 rounded-lg px-3 text-xs text-white/85 hover:text-white focus-visible:outline-2 focus-visible:outline-marine-300 motion-reduce:hidden"
        >
          {paused ? 'Play animation' : 'Pause animation'}
        </button>
      )}
    </HeroMotionContext>
  )
}
