"use client"

import { useRef } from "react"
import { INK, CANVAS_BG, clamp, useSimLoop, SparkleBurst, type SceneProps } from "./scene-utils"

const TEAL = "#0A7EA4"
const IN_SEC = 4
const OUT_SEC = 6
const CYCLE = IN_SEC + OUT_SEC
const CYCLES_NEEDED = 3

interface BreathingSceneProps extends SceneProps {
  inLabel: string
  outLabel: string
}

export function PacedBreathingScene({ onDone, inLabel, outLabel }: BreathingSceneProps) {
  const doneFiredRef = useRef(false)
  const sim = useRef({ t: 0, burst: -1 })

  useSimLoop((dt) => {
    const s = sim.current
    if (s.t < CYCLE * CYCLES_NEEDED) {
      s.t += dt
      if (s.t >= CYCLE * CYCLES_NEEDED && !doneFiredRef.current) {
        doneFiredRef.current = true
        s.burst = 0
        onDone?.()
      }
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.1)
  })

  const s = sim.current
  const tInCycle = s.t % CYCLE
  const inhaling = tInCycle < IN_SEC
  // Eased breath progress 0..1 (small at rest, big at full inhale)
  const raw = inhaling ? tInCycle / IN_SEC : 1 - (tInCycle - IN_SEC) / OUT_SEC
  const eased = raw * raw * (3 - 2 * raw) // smoothstep
  const finished = s.t >= CYCLE * CYCLES_NEEDED

  const breath = finished ? 0.35 : eased
  const r = 18 + breath * 26
  const cyclesDone = Math.min(CYCLES_NEEDED, Math.floor(s.t / CYCLE))
  const secondsLeft = Math.ceil(inhaling ? IN_SEC - tInCycle : OUT_SEC - (tInCycle - IN_SEC))

  return (
    <div className="relative h-full w-full touch-none select-none overflow-hidden">
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* soft halo rings */}
        {[1.45, 1.25].map((m, i) => (
          <circle key={i} cx={100} cy={66} r={r * m} fill={TEAL} opacity={0.06 + i * 0.04} />
        ))}
        {/* breathing orb */}
        <circle cx={100} cy={66} r={r} fill={TEAL} opacity={0.85} />
        <circle cx={100} cy={66} r={r} fill="none" stroke={INK} strokeWidth={1.5} />
        <ellipse cx={100 - r * 0.32} cy={66 - r * 0.38} rx={r * 0.3} ry={r * 0.18} fill="#FFFFFF" opacity={0.35} />
        {/* phase label above the orb, countdown inside it */}
        {!finished && (
          <>
            <text x={100} y={14} textAnchor="middle" fontSize={9} fontWeight={700} fill={INK} opacity={0.75} style={{ letterSpacing: 2 }}>
              {(inhaling ? inLabel : outLabel).toUpperCase()}
            </text>
            <text x={100} y={70} textAnchor="middle" fontSize={11} fontWeight={700} fill="#FFFFFF" opacity={0.9} style={{ fontVariantNumeric: "tabular-nums" }}>
              {secondsLeft}
            </text>
          </>
        )}
        {/* cycle dots */}
        <g transform="translate(100 124)">
          {Array.from({ length: CYCLES_NEEDED }).map((_, i) => (
            <circle
              key={i}
              cx={(i - (CYCLES_NEEDED - 1) / 2) * 14}
              cy={0}
              r={3.4}
              fill={i < cyclesDone ? TEAL : "#FFFFFF"}
              stroke={INK}
              strokeWidth={1.2}
            />
          ))}
        </g>
        {/* progress arc around the orb area */}
        <circle
          cx={100}
          cy={66}
          r={52}
          fill="none"
          stroke={TEAL}
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={`${clamp(s.t / (CYCLE * CYCLES_NEEDED), 0, 1) * 326.7} 326.7`}
          transform="rotate(-90 100 66)"
          opacity={0.35}
        />
        <SparkleBurst cx={100} cy={66} progress={s.burst} />
      </svg>
    </div>
  )
}
