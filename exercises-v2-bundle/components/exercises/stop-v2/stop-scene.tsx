"use client"

import { useRef } from "react"
import {
  INK,
  CANVAS_BG,
  capturePointer,
  clamp,
  lerp,
  lerpHex,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "../tipp-v2/scene-utils"

const RED = "#E25555"
const HOLD_SECONDS = 3
const STREAK_COUNT = 9

interface StopSceneProps extends SceneProps {
  holdLabel: string
}

interface Streak {
  y: number
  x: number
  len: number
  v: number
  color: string
  width: number
}

/**
 * S — Stop. The screen races with impulse streaks. Press and hold completely
 * still: everything decelerates, and after ~3s of stillness the world stands
 * still around a solid STOP sign.
 */
export function StopScene({ onDone, holdLabel }: StopSceneProps) {
  const doneFiredRef = useRef(false)
  const holdRef = useRef(false)
  const lastPosRef = useRef({ x: 0, y: 0 })
  const moveRef = useRef(0) // accumulated movement since last sim step
  const streaksRef = useRef<Streak[] | null>(null)

  if (!streaksRef.current) {
    const colors = [RED, "#F4A340", "#0A7EA4"]
    streaksRef.current = Array.from({ length: STREAK_COUNT }).map((_, i) => ({
      y: 14 + (i * 118) / STREAK_COUNT + (i % 3) * 2,
      x: (i * 67) % 200,
      len: 14 + (i % 4) * 8,
      v: (54 + (i % 5) * 26) * (i % 2 ? 1 : -1),
      color: colors[i % colors.length],
      width: 1.6 + (i % 3) * 0.7,
    }))
  }

  const sim = useRef({ t: 0, still: 0, speed: 1, burst: -1 })

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt

    const moved = moveRef.current
    moveRef.current = 0

    if (!doneFiredRef.current) {
      // Stillness builds only while pressing AND keeping the finger still
      if (holdRef.current && moved < 6) {
        s.still = clamp(s.still + dt / HOLD_SECONDS, 0, 1)
      } else {
        s.still = clamp(s.still - dt / 1.6, 0, 1)
      }
    }

    // The world's speed follows stillness inversely
    s.speed = lerp(s.speed, doneFiredRef.current ? 0 : 1 - s.still, 0.12)

    // Streaks race; they slow to a halt as stillness builds
    for (const st of streaksRef.current!) {
      st.x += st.v * s.speed * dt
      if (st.x > 220) st.x -= 240
      if (st.x < -20) st.x += 240
    }

    if (s.still >= 1 && !doneFiredRef.current) {
      doneFiredRef.current = true
      s.burst = 0
      onDone?.()
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.3)
  })

  const s = sim.current
  const pct = Math.round(s.still * 100)
  // The sign vibrates while the world races, and settles as stillness grows
  const jitterX = Math.sin(s.t * 31) * 2.2 * s.speed
  const jitterY = Math.cos(s.t * 27) * 1.8 * s.speed
  const signColor = lerpHex("#C9CDD1", RED, s.still * 0.4 + (doneFiredRef.current ? 0.6 : 0))
  const ringCirc = 2 * Math.PI * 34

  // Octagon points (radius 24 around origin)
  const oct = Array.from({ length: 8 })
    .map((_, i) => {
      const a = (Math.PI / 8) * (2 * i + 1)
      return `${(Math.cos(a) * 24).toFixed(2)},${(Math.sin(a) * 24).toFixed(2)}`
    })
    .join(" ")

  return (
    <div
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={(e) => {
        capturePointer(e)
        holdRef.current = true
        lastPosRef.current = { x: e.clientX, y: e.clientY }
        moveRef.current = 0
      }}
      onPointerMove={(e) => {
        if (!holdRef.current) return
        const dx = e.clientX - lastPosRef.current.x
        const dy = e.clientY - lastPosRef.current.y
        moveRef.current += Math.hypot(dx, dy)
        lastPosRef.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={() => (holdRef.current = false)}
      onPointerCancel={() => (holdRef.current = false)}
    >
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* racing impulse streaks */}
        {streaksRef.current!.map((st, i) => (
          <line
            key={i}
            x1={st.x}
            y1={st.y}
            x2={st.x + st.len * (st.v > 0 ? -1 : 1)}
            y2={st.y}
            stroke={st.color}
            strokeWidth={st.width}
            strokeLinecap="round"
            opacity={0.12 + 0.5 * s.speed}
          />
        ))}

        {/* STOP sign, vibrating with the chaos, settling with stillness */}
        <g transform={`translate(${100 + jitterX} ${66 + jitterY})`}>
          <polygon points={oct} fill={signColor} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <polygon
            points={Array.from({ length: 8 })
              .map((_, i) => {
                const a = (Math.PI / 8) * (2 * i + 1)
                return `${(Math.cos(a) * 19.5).toFixed(2)},${(Math.sin(a) * 19.5).toFixed(2)}`
              })
              .join(" ")}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.4}
            opacity={0.8}
          />
          <text x={0} y={3.5} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#FFFFFF" style={{ letterSpacing: 0.5 }}>
            STOP
          </text>
        </g>

        {/* stillness ring around the sign */}
        <circle
          cx={100}
          cy={66}
          r={34}
          fill="none"
          stroke={INK}
          strokeWidth={1.2}
          opacity={0.15}
        />
        <circle
          cx={100}
          cy={66}
          r={34}
          fill="none"
          stroke={RED}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray={`${s.still * ringCirc} ${ringCirc}`}
          transform="rotate(-90 100 66)"
        />

        {/* hold prompt while pressing */}
        {holdRef.current && !doneFiredRef.current && (
          <text x={100} y={118} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={INK} opacity={0.7} style={{ letterSpacing: 1.5 }}>
            {holdLabel.toUpperCase()}
          </text>
        )}
        {/* press hint before first hold */}
        {!holdRef.current && s.still < 0.05 && !doneFiredRef.current && (
          <circle cx={100} cy={66} r={40 + ((s.t * 1.2) % 1) * 9} fill="none" stroke={INK} strokeWidth={1.4} opacity={(1 - ((s.t * 1.2) % 1)) * 0.4} />
        )}

        <SparkleBurst cx={100} cy={66} progress={s.burst} />
      </svg>

      <div
        className="pointer-events-none absolute right-3 top-3 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
        style={{ borderColor: INK, color: INK, background: "rgba(255,255,255,0.7)" }}
      >
        {pct}%
      </div>
    </div>
  )
}
