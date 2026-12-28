'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useHeroMotion } from '@/components/backgrounds/HeroMotion'

const ElectricLogo = dynamic(() => import('@/components/ui/ElectricLogo'), { ssr: false })

/** White NAVO logo with brand cyan lightning around the peak and the word NAVO. */
export function HeroLogo() {
  const { ready, phone, paused } = useHeroMotion()

  return (
    <div className="relative mx-auto mb-7 w-fit md:mb-8">
      {/* Deep blue behind the logo, so white stays visible on the brightest light */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-32 -inset-y-20 bg-[radial-gradient(closest-side,rgba(10,30,120,0.92),rgba(10,30,120,0.72)_50%,transparent)]"
      />
      {ready && (
        // Centered on the traced mark, which is the logo without its small bottom line
        <div
          aria-hidden="true"
          className="pointer-events-auto absolute left-[49.5%] top-[42.8%] h-[200%] w-[220%] -translate-x-1/2 -translate-y-1/2"
        >
          <ElectricLogo
            src="/logos/navo-mark-trace.png"
            color="#66E8FF"
            glowColor="#00D4FF"
            scale={0.446}
            // Finer than the defaults, so the letters stay sharp at this small size
            thickness={0.7}
            glow={0.4}
            intensity={0.85}
            bend={1.4}
            crackle={2}
            arcs={2}
            paused={paused}
            maxFps={24}
            maxDpr={phone ? 1 : 2}
          />
        </div>
      )}
      <Image
        src="/logos/navo-white.png"
        alt="NAVO Marine Technologies"
        width={900}
        height={786}
        sizes="(min-width: 768px) 260px, 180px"
        priority
        className="pointer-events-none relative h-32 w-auto md:h-44"
      />
    </div>
  )
}
