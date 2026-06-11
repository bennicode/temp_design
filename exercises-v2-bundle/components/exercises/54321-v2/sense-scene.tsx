"use client"

import { useRef } from "react"
import {
  INK,
  SKIN,
  CANVAS_BG,
  capturePointer,
  clamp,
  lerp,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "../tipp-v2/scene-utils"

export type SenseKey = "see" | "touch" | "hear" | "smell" | "taste"

const SENSE_COLOR: Record<SenseKey, string> = {
  see: "#0A7EA4",
  touch: "#F4A340",
  hear: "#7DC4DE",
  smell: "#558B2F",
  taste: "#FF6B6B",
}

// The pause that makes it grounding: you must actually go find a real thing
const COOLDOWN_SECONDS = 2
const FIRST_TAP_DELAY = 1.5

interface SenseSceneProps extends SceneProps {
  sense: SenseKey
  count: number
  takeYourTimeLabel: string
  tapLabel: string
}

/* ============ hand-drawn sense icons (centered on 0,0, ~56 wide) ============ */

function EyeIcon({ color, blink }: { color: string; blink: number }) {
  // blink 0..1 → lid closes
  const open = 1 - blink
  return (
    <g>
      <path
        d={`M -30 0 Q 0 ${-24 * open} 30 0 Q 0 ${24 * open} -30 0 Z`}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {open > 0.25 && (
        <>
          <circle cx={0} cy={0} r={11 * open} fill={color} stroke={INK} strokeWidth={1.6} />
          <circle cx={0} cy={0} r={5 * open} fill={INK} />
          <circle cx={-3} cy={-3 * open} r={2.2} fill="#FFFFFF" opacity={0.85} />
        </>
      )}
      {/* lashes */}
      <g stroke={INK} strokeWidth={1.6} strokeLinecap="round">
        <line x1={-22} y1={-10 * open - 3} x2={-26} y2={-14 * open - 5} />
        <line x1={0} y1={-13.5 * open - 3} x2={0} y2={-18 * open - 5} />
        <line x1={22} y1={-10 * open - 3} x2={26} y2={-14 * open - 5} />
      </g>
    </g>
  )
}

function HandIcon({ color, wiggle }: { color: string; wiggle: number }) {
  return (
    <g transform={`rotate(${wiggle * 4})`}>
      {/* palm */}
      <path
        d="M -14 18 Q -17 2 -13 -6 L -13 -14 Q -13 -18 -9.8 -18 Q -6.6 -18 -6.6 -14 L -6.6 -8
           L -6.6 -19 Q -6.6 -23 -3.3 -23 Q 0 -23 0 -19 L 0 -8
           L 0 -17.5 Q 0 -21.5 3.3 -21.5 Q 6.6 -21.5 6.6 -17.5 L 6.6 -8
           L 6.6 -14.5 Q 6.6 -18 9.6 -18 Q 12.6 -18 12.6 -14.5 L 13.5 2 Q 14 12 8 18 Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* thumb */}
      <path d="M -13 2 Q -22 -2 -23 -8 Q -23.5 -12 -20 -12 Q -16 -12 -13 -6" fill={SKIN} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      {/* touch ripples at the fingertip */}
      <g stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.9}>
        <path d="M 10 -26 Q 14 -24 15 -20" />
        <path d="M 15 -31 Q 21 -28 22.5 -22" />
      </g>
    </g>
  )
}

function EarIcon({ color, t }: { color: string; t: number }) {
  return (
    <g>
      <path
        d="M -6 -22 Q 14 -28 16 -8 Q 17 4 8 10 Q 2 14 1 20 Q 0 26 -7 25 Q -14 24 -13 16"
        fill={SKIN}
        stroke={INK}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M -4 -14 Q 8 -17 9 -6 Q 9.5 1 3 5" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M -2 -7 Q 3 -8 3.5 -3" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" opacity={0.7} />
      {/* incoming sound waves, gently animated */}
      <g stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round">
        <path d={`M ${-26 - Math.sin(t * 3) * 1.5} -8 Q ${-22 - Math.sin(t * 3) * 1.5} 0 ${-26 - Math.sin(t * 3) * 1.5} 8`} opacity={0.85} />
        <path d={`M ${-33 - Math.sin(t * 3 + 1) * 1.5} -12 Q ${-27 - Math.sin(t * 3 + 1) * 1.5} 0 ${-33 - Math.sin(t * 3 + 1) * 1.5} 12`} opacity={0.55} />
      </g>
    </g>
  )
}

function NoseIcon({ color, t }: { color: string; t: number }) {
  const drift = Math.sin(t * 2.2) * 2
  return (
    <g>
      <path
        d="M 2 -24 Q 0 -10 -6 0 Q -12 9 -6 13 Q 0 17 6 12"
        fill="none"
        stroke={INK}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path d="M -2 12 Q 1 14 4 12" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      {/* rising scent wisps */}
      <g stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round">
        <path d={`M ${16 + drift} 10 Q ${20 + drift} 2 ${16 + drift} -6 Q ${12 + drift} -14 ${16 + drift} -22`} opacity={0.85} />
        <path d={`M ${26 - drift} 8 Q ${30 - drift} 1 ${26 - drift} -6 Q ${22 - drift} -13 ${26 - drift} -20`} opacity={0.5} />
      </g>
    </g>
  )
}

function MouthIcon({ color }: { color: string }) {
  return (
    <g>
      {/* lips */}
      <path
        d="M -24 -2 Q -12 -12 0 -6 Q 12 -12 24 -2 Q 14 14 0 14 Q -14 14 -24 -2 Z"
        fill={color}
        stroke={INK}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* mouth opening + tongue */}
      <path d="M -16 0 Q 0 6 16 0 Q 8 9 0 9 Q -8 9 -16 0 Z" fill="#FFFFFF" opacity={0.9} />
      <path d="M -7 5.5 Q 0 12 7 5.5 Q 4 8.5 0 8.5 Q -4 8.5 -7 5.5 Z" fill="#E08585" stroke={INK} strokeWidth={1} />
    </g>
  )
}

/**
 * One step of 5-4-3-2-1. The real exercise happens in the user's actual
 * environment — this scene is the counter that paces it. Find a real thing,
 * then tap anywhere to collect it. A short cooldown between taps enforces
 * "really notice it" instead of mindless rapid tapping.
 */
export function SenseScene({ onDone, sense, count, takeYourTimeLabel, tapLabel }: SenseSceneProps) {
  const doneFiredRef = useRef(false)
  const color = SENSE_COLOR[sense]
  const sim = useRef({
    t: 0,
    collected: 0,
    cooldown: FIRST_TAP_DELAY,
    pops: [] as number[], // fill age per collected slot
    burstAt: -1,
    burst: -1,
    blink: 0,
  })

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt
    s.cooldown = Math.max(0, s.cooldown - dt)
    for (let i = 0; i < s.pops.length; i++) s.pops[i] = Math.min(1, s.pops[i] + dt * 3)
    // occasional blink for the eye icon
    s.blink = Math.max(0, s.blink - dt * 5)
    if (sense === "see" && Math.random() < dt / 3.5) s.blink = 1
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.3)
  })

  const collect = (e: React.PointerEvent) => {
    capturePointer(e)
    const s = sim.current
    if (doneFiredRef.current || s.cooldown > 0 || s.collected >= count) return
    s.collected += 1
    s.pops.push(0)
    s.burstAt = s.collected - 1
    s.burst = 0
    if (s.collected >= count) {
      doneFiredRef.current = true
      // small beat so the last pop lands before the success card
      setTimeout(() => onDone?.(), 450)
    } else {
      s.cooldown = COOLDOWN_SECONDS
    }
  }

  const s = sim.current
  const ready = s.cooldown <= 0 && s.collected < count && !doneFiredRef.current
  const breathe = 1 + Math.sin(s.t * 2.2) * 0.035
  const slotSpacing = Math.min(26, 132 / Math.max(count - 1, 1))
  const slotsWidth = (count - 1) * slotSpacing
  const slotY = 116

  const renderIcon = () => {
    switch (sense) {
      case "see":
        return <EyeIcon color={color} blink={s.blink} />
      case "touch":
        return <HandIcon color={color} wiggle={ready ? Math.sin(s.t * 2.5) : 0} />
      case "hear":
        return <EarIcon color={color} t={s.t} />
      case "smell":
        return <NoseIcon color={color} t={s.t} />
      case "taste":
        return <MouthIcon color={color} />
    }
  }

  return (
    <div className="relative h-full w-full touch-none select-none overflow-hidden" onPointerDown={collect}>
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* soft halo behind the sense icon */}
        <circle cx={100} cy={56} r={40} fill={color} opacity={0.08} />
        <circle cx={100} cy={56} r={31} fill={color} opacity={0.07} />

        {/* sense icon, gently breathing; ready-ring pulses when a tap is allowed */}
        {ready && (
          <circle cx={100} cy={56} r={42 + ((s.t * 1.3) % 1) * 9} fill="none" stroke={color} strokeWidth={1.5} opacity={(1 - ((s.t * 1.3) % 1)) * 0.5} />
        )}
        <g transform={`translate(100 56) scale(${breathe})`}>{renderIcon()}</g>

        {/* state label */}
        {!doneFiredRef.current && (
          <text x={100} y={100} textAnchor="middle" fontSize={5} fontWeight={700} fill={ready ? INK : color} opacity={ready ? 0.65 : 0.9} style={{ letterSpacing: 0.6 }}>
            {(ready ? tapLabel : takeYourTimeLabel).toUpperCase()}
          </text>
        )}

        {/* cooldown ring drains while you go and really notice */}
        {!ready && !doneFiredRef.current && s.collected < count && (
          <g transform="translate(100 56)">
            <circle
              r={38}
              fill="none"
              stroke={color}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeDasharray={`${(s.cooldown / (s.collected === 0 ? FIRST_TAP_DELAY : COOLDOWN_SECONDS)) * 238.7} 238.7`}
              transform="rotate(-90)"
              opacity={0.55}
            />
          </g>
        )}

        {/* collect slots */}
        <g transform={`translate(${100 - slotsWidth / 2} ${slotY})`}>
          {Array.from({ length: count }).map((_, i) => {
            const filled = i < s.collected
            const pop = filled ? s.pops[i] ?? 1 : 0
            // springy overshoot on fill
            const scale = filled ? 1 + Math.sin(clamp(pop, 0, 1) * Math.PI) * 0.45 : 1
            return (
              <g key={i} transform={`translate(${i * slotSpacing} 0) scale(${scale})`}>
                {filled ? (
                  <>
                    <circle r={7.5} fill={color} stroke={INK} strokeWidth={1.5} />
                    <path d="M -3 0 L -0.8 2.4 L 3.4 -2.2" fill="none" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </>
                ) : (
                  <>
                    <circle r={7.5} fill="#FFFFFF" stroke={color} strokeWidth={1.5} strokeDasharray="2.5 2.5" opacity={0.85} />
                    <text y={2.6} textAnchor="middle" fontSize={7} fontWeight={700} fill={color} opacity={0.55}>
                      {i + 1}
                    </text>
                  </>
                )}
              </g>
            )
          })}
        </g>

        {s.burstAt >= 0 && (
          <SparkleBurst cx={100 - slotsWidth / 2 + s.burstAt * slotSpacing} cy={slotY} progress={s.burst} />
        )}
      </svg>
      {/* no extra counter chip here — the slot row IS the count */}
    </div>
  )
}

/* ============ closing scene: one slow grounding breath ============ */

const IN_SEC = 4
const OUT_SEC = 6

interface ClosingBreathSceneProps extends SceneProps {
  inLabel: string
  outLabel: string
}

export function ClosingBreathScene({ onDone, inLabel, outLabel }: ClosingBreathSceneProps) {
  const doneFiredRef = useRef(false)
  const sim = useRef({ t: 0, burst: -1 })

  useSimLoop((dt) => {
    const s = sim.current
    if (s.t < IN_SEC + OUT_SEC) {
      s.t += dt
      if (s.t >= IN_SEC + OUT_SEC && !doneFiredRef.current) {
        doneFiredRef.current = true
        s.burst = 0
        onDone?.()
      }
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.1)
  })

  const s = sim.current
  const inhaling = s.t < IN_SEC
  const raw = inhaling ? s.t / IN_SEC : Math.max(0, 1 - (s.t - IN_SEC) / OUT_SEC)
  const eased = raw * raw * (3 - 2 * raw)
  const finished = s.t >= IN_SEC + OUT_SEC
  const breath = finished ? 0.35 : eased
  const r = 18 + breath * 26
  const secondsLeft = Math.ceil(inhaling ? IN_SEC - s.t : OUT_SEC - (s.t - IN_SEC))

  // The five sense colors orbit the breath — everything you just gathered
  const senses: SenseKey[] = ["see", "touch", "hear", "smell", "taste"]

  return (
    <div className="relative h-full w-full touch-none select-none overflow-hidden">
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {[1.45, 1.25].map((m, i) => (
          <circle key={i} cx={100} cy={66} r={r * m} fill="#0A7EA4" opacity={0.06 + i * 0.04} />
        ))}
        <circle cx={100} cy={66} r={r} fill="#0A7EA4" opacity={0.85} />
        <circle cx={100} cy={66} r={r} fill="none" stroke={INK} strokeWidth={1.5} />
        <ellipse cx={100 - r * 0.32} cy={66 - r * 0.38} rx={r * 0.3} ry={r * 0.18} fill="#FFFFFF" opacity={0.35} />

        {/* the five collected senses orbit slowly */}
        {senses.map((key, i) => {
          const a = (i / senses.length) * Math.PI * 2 + s.t * 0.45
          const orbitR = r + 16
          return (
            <circle
              key={key}
              cx={100 + Math.cos(a) * orbitR}
              cy={66 + Math.sin(a) * orbitR * 0.8}
              r={4}
              fill={SENSE_COLOR[key]}
              stroke={INK}
              strokeWidth={1.2}
            />
          )
        })}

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

        <SparkleBurst cx={100} cy={66} progress={s.burst} />
      </svg>
    </div>
  )
}
