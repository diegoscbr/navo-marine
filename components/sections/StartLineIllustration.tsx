'use client'

import { useState } from 'react'

const BOATS = [
  { x: 70, y: 128 },
  { x: 125, y: 122 },
  { x: 180, y: 84, over: true },
  { x: 235, y: 126 },
  { x: 290, y: 120 },
]

/** Explains an early start. Shows the final frame until someone presses play. */
export function StartLineIllustration() {
  const [run, setRun] = useState(0)

  return (
    <figure className="rounded-xl border border-white/[0.08] bg-navy-800 p-6">
      <svg
        key={run}
        viewBox="0 0 360 200"
        role="img"
        aria-label="Five boats at a starting line. One boat is over the line at the start and is marked as early."
        className={`w-full ${run > 0 ? 'start-line-play' : ''}`}
      >
        <line x1="30" y1="104" x2="330" y2="104" stroke="#7AADFF" strokeWidth="2" strokeDasharray="6 5" />
        {[30, 330].map((x) => (
          <rect key={x} x={x - 8} y="92" width="16" height="24" rx="3" fill="#1E6EFF" stroke="#fff" />
        ))}
        <text x="30" y="136" textAnchor="middle" className="fill-white text-[12px]">
          Atlas 2
        </text>
        <text x="330" y="136" textAnchor="middle" className="fill-white text-[12px]">
          Atlas 2
        </text>
        {BOATS.map((boat) => (
          <g key={boat.x} transform={`translate(${boat.x} ${boat.y})`}>
            <g className="start-line-boat">
              <path d="M0 -20 C9 -6 9 10 6 18 H-6 C-9 10 -9 -6 0 -20 Z" fill={boat.over ? '#fff' : '#7AADFF'} />
            </g>
            {boat.over && (
              <g className="start-line-flag">
                <circle r="27" fill="none" stroke="#fff" strokeWidth="2" />
                <text y="-36" textAnchor="middle" className="fill-white text-[14px] font-semibold">
                  Over early
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
      <figcaption className="mt-4 text-base text-white/85">
        Illustration, not live data. The boat that started early goes back. The other four keep
        racing.
      </figcaption>
      <button
        type="button"
        onClick={() => setRun((count) => count + 1)}
        className="glass-btn glass-btn-ghost mt-4 min-h-11 px-4 text-sm font-medium motion-reduce:hidden"
      >
        Play the start
      </button>
    </figure>
  )
}
