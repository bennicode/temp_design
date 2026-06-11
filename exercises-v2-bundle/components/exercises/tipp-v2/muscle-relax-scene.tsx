"use client"

import { useRef } from "react"
import {
  INK,
  SKIN,
  CANVAS_BG,
  ACCENT,
  GREEN,
  capturePointer,
  clamp,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "./scene-utils"

const TEAL = "#0A7EA4"
const GROUPS = ["hands", "shoulders", "jaw"] as const
const HOLD_SEC = 4

interface MuscleRelaxSceneProps extends SceneProps {
  groupLabels: string[] // [hands, shoulders, jaw]
  tenseLabel: string
  releaseLabel: string
}

export function MuscleRelaxScene({ onDone, groupLabels, tenseLabel, releaseLabel }: MuscleRelaxSceneProps) {
  const doneFiredRef = useRef(false)
  const holdRef = useRef(false)
  const sim = useRef({
    group: 0, // 0 hands, 1 shoulders, 2 jaw, 3 = all done
    tension: 0,
    relaxGlow: 0, // brief green glow after a successful release
    burst: -1,
    burstAt: { x: 100, y: 70 },
    t: 0,
  })

  const burstPosFor = (g: number) => (g === 0 ? { x: 100, y: 92 } : g === 1 ? { x: 100, y: 58 } : { x: 100, y: 38 })

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt
    if (s.group < GROUPS.length) {
      if (holdRef.current) {
        s.tension = clamp(s.tension + dt / HOLD_SEC, 0, 1)
      } else {
        if (s.tension >= 1) {
          // Successful release → celebrate and advance
          s.burstAt = burstPosFor(s.group)
          s.burst = 0
          s.relaxGlow = 1
          s.group += 1
          s.tension = 0
          if (s.group >= GROUPS.length && !doneFiredRef.current) {
            doneFiredRef.current = true
            onDone?.()
          }
        } else {
          s.tension = clamp(s.tension - dt * 0.8, 0, 1)
        }
      }
    }
    s.relaxGlow = clamp(s.relaxGlow - dt * 0.7, 0, 1)
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.3)
  })

  const s = sim.current
  const g = s.group
  const tension = s.tension
  const holding = holdRef.current
  const ready = tension >= 1 && holding
  // Quiver grows with tension while holding
  const jx = holding ? Math.sin(s.t * 55) * tension * 1.4 : 0
  const jy = holding ? Math.cos(s.t * 47) * tension * 1 : 0

  const hl = (idx: number) => (g === idx ? { glow: true, jx, jy } : { glow: false, jx: 0, jy: 0 })
  const hands = hl(0)
  const shoulders = hl(1)
  const jaw = hl(2)

  const glowColor = ready ? GREEN : ACCENT
  const allDone = g >= GROUPS.length

  // Fists clench with tension on the hands step
  const handR = 6 - (g === 0 ? tension * 1.5 : 0)
  // Shoulders raise with tension
  const shoulderLift = g === 1 ? tension * 4 : 0
  // Jaw clenches (mouth flattens)
  const jawT = g === 2 ? tension : 0

  return (
    <div
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={(e) => {
        capturePointer(e)
        holdRef.current = true
      }}
      onPointerUp={() => (holdRef.current = false)}
      onPointerCancel={() => (holdRef.current = false)}
      onPointerLeave={() => (holdRef.current = false)}
    >
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* calm halo when finished */}
        {allDone && <circle cx={100} cy={64} r={56} fill={GREEN} opacity={0.08} />}

        {/* ===== chibi figure ===== */}
        <g transform="translate(100 64)">
          {/* shadow */}
          <ellipse cx={0} cy={58} rx={24} ry={4} fill={INK} opacity={0.12} />

          {/* legs */}
          <rect x={-10} y={32} width={7} height={22} rx={3.5} fill={TEAL} stroke={INK} strokeWidth={1.4} />
          <rect x={3} y={32} width={7} height={22} rx={3.5} fill={TEAL} stroke={INK} strokeWidth={1.4} />
          <ellipse cx={-6.5} cy={55} rx={5.5} ry={2.8} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
          <ellipse cx={6.5} cy={55} rx={5.5} ry={2.8} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />

          {/* shoulders / torso (lifts when tensing shoulders) */}
          <g transform={`translate(${shoulders.jx} ${shoulders.jy - shoulderLift})`}>
            {shoulders.glow && (
              <ellipse cx={0} cy={-2} rx={20} ry={9} fill="none" stroke={glowColor} strokeWidth={1.6} opacity={0.5 + tension * 0.4} />
            )}
            <rect x={-14} y={-6} width={28} height={40} rx={11} fill={TEAL} stroke={INK} strokeWidth={1.5} />
            <ellipse cx={-5} cy={2} rx={4} ry={6} fill="#FFFFFF" opacity={0.22} />
            {/* arms hang down */}
            <rect x={-21} y={-2} width={6.5} height={26} rx={3.2} fill={TEAL} stroke={INK} strokeWidth={1.4} />
            <rect x={14.5} y={-2} width={6.5} height={26} rx={3.2} fill={TEAL} stroke={INK} strokeWidth={1.4} />
          </g>

          {/* hands (fists clench when tensing hands) */}
          <g transform={`translate(${hands.jx} ${hands.jy - shoulderLift})`}>
            {hands.glow && (
              <>
                <circle cx={-17.8} cy={28} r={9.5} fill="none" stroke={glowColor} strokeWidth={1.6} opacity={0.5 + tension * 0.4} />
                <circle cx={17.8} cy={28} r={9.5} fill="none" stroke={glowColor} strokeWidth={1.6} opacity={0.5 + tension * 0.4} />
              </>
            )}
            <circle cx={-17.8} cy={28} r={handR} fill={SKIN} stroke={INK} strokeWidth={1.4} />
            <circle cx={17.8} cy={28} r={handR} fill={SKIN} stroke={INK} strokeWidth={1.4} />
            {/* knuckle lines appear when clenched */}
            {g === 0 && tension > 0.4 && (
              <g stroke={INK} strokeWidth={0.9} opacity={(tension - 0.4) * 1.6}>
                <line x1={-20} y1={26.5} x2={-15.5} y2={26.5} />
                <line x1={15.5} y1={26.5} x2={20} y2={26.5} />
              </g>
            )}
          </g>

          {/* head + jaw */}
          <g transform={`translate(${jaw.jx} ${jaw.jy - shoulderLift})`}>
            {jaw.glow && (
              <ellipse cx={0} cy={-18} rx={13} ry={8} fill="none" stroke={glowColor} strokeWidth={1.6} opacity={0.5 + tension * 0.4} />
            )}
            <circle cx={0} cy={-26} r={17} fill={SKIN} stroke={INK} strokeWidth={1.5} />
            <ellipse cx={-6} cy={-32} rx={4.5} ry={2.2} fill="#FFFFFF" opacity={0.4} />
            <path d="M -10 -40 Q -4 -47 2 -41 Q 7 -46 11 -38 Q 5 -42 0 -39 Q -5 -44 -10 -40 Z" fill="#3A2A1A" stroke={INK} strokeWidth={1.1} />
            {/* eyes: squeeze shut with jaw tension */}
            {jawT > 0.5 ? (
              <g stroke={INK} strokeWidth={1.5} strokeLinecap="round">
                <line x1={-7.5} y1={-26} x2={-3.5} y2={-26} />
                <line x1={3.5} y1={-26} x2={7.5} y2={-26} />
              </g>
            ) : (
              <>
                <circle cx={-5.5} cy={-26} r={1.6} fill={INK} />
                <circle cx={5.5} cy={-26} r={1.6} fill={INK} />
              </>
            )}
            {/* mouth: clenched line vs gentle smile */}
            {jawT > 0.3 ? (
              <line x1={-4.5 - jawT * 1.5} y1={-17.5} x2={4.5 + jawT * 1.5} y2={-17.5} stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
            ) : (
              <path d="M -4 -19 Q 0 -15.5 4 -19" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
            )}
          </g>
        </g>

        {/* tension meter */}
        <g transform="translate(14 20)">
          <rect x={0} y={0} width={8} height={96} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={1.3} />
          <rect x={1.5} y={1.5 + 93 * (1 - tension)} width={5} height={93 * tension} rx={2.5} fill={ready ? GREEN : ACCENT} />
        </g>

        {/* group checklist on the right */}
        <g transform="translate(148 26)">
          {GROUPS.map((_, i) => (
            <g key={i} transform={`translate(0 ${i * 18})`}>
              <circle cx={0} cy={0} r={5} fill={i < g ? GREEN : i === g ? "#FFFFFF" : "#F0EBDC"} stroke={INK} strokeWidth={1.2} />
              {i < g && <path d="M -2.2 0 L -0.6 1.8 L 2.4 -1.8" fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />}
              <text x={9} y={3} fontSize={7.5} fontWeight={i === g ? 800 : 600} fill={INK} opacity={i === g ? 1 : 0.5}>
                {groupLabels[i] ?? ""}
              </text>
            </g>
          ))}
        </g>

        <SparkleBurst cx={s.burstAt.x} cy={s.burstAt.y} progress={s.burst} />
      </svg>

      {/* hold / release prompt */}
      {!allDone && (
        <div
          className={`pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border-2 px-3 py-0.5 text-[11px] font-bold ${ready ? "animate-pulse" : ""}`}
          style={{
            borderColor: INK,
            color: ready ? "#FFFFFF" : INK,
            background: ready ? GREEN : "rgba(255,255,255,0.75)",
          }}
        >
          {ready ? releaseLabel : tenseLabel}
        </div>
      )}
    </div>
  )
}
