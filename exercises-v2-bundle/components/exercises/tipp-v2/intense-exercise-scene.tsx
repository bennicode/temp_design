"use client"

import { useRef } from "react"
import {
  INK,
  SKIN,
  CANVAS_BG,
  ACCENT,
  clamp,
  lerp,
  useSimLoop,
  ConfettiBurst,
  type SceneProps,
} from "./scene-utils"

const TEAL = "#0A7EA4"

interface Ripple {
  x: number
  y: number
  life: number
}

/** Chibi figure doing jumping jacks. phase 0..1 = closed → star pose. */
function JumpingJackFigure({ phase, bounce }: { phase: number; bounce: number }) {
  const armAngle = lerp(30, 165, phase) // from beside body to overhead
  const legAngle = lerp(2, 24, phase) // legs swing outward from the hips
  const y = -bounce * 7
  return (
    <g transform={`translate(100 ${84 + y})`}>
      {/* shadow on the ground */}
      <ellipse cx={0} cy={36} rx={20 - bounce * 5} ry={3.6} fill={INK} opacity={0.12} />
      {/* legs — each leg + sneaker is one group pivoting at its own hip */}
      <g transform={`rotate(${legAngle} -5.5 15)`}>
        <rect x={-8.75} y={13} width={6.5} height={20} rx={3.2} fill={TEAL} stroke={INK} strokeWidth={1.4} />
        <ellipse cx={-7} cy={34} rx={5} ry={2.6} fill="#FFFFFF" stroke={INK} strokeWidth={1.3} />
      </g>
      <g transform={`rotate(${-legAngle} 5.5 15)`}>
        <rect x={2.25} y={13} width={6.5} height={20} rx={3.2} fill={TEAL} stroke={INK} strokeWidth={1.4} />
        <ellipse cx={7} cy={34} rx={5} ry={2.6} fill="#FFFFFF" stroke={INK} strokeWidth={1.3} />
      </g>
      {/* body */}
      <rect x={-11} y={-6} width={22} height={24} rx={9} fill={TEAL} stroke={INK} strokeWidth={1.5} />
      <ellipse cx={-4} cy={0} rx={3.4} ry={5} fill="#FFFFFF" opacity={0.22} />
      {/* arms (rotate around shoulders) */}
      <g transform={`rotate(${armAngle} -10 -2)`}>
        <rect x={-13} y={-4} width={6} height={19} rx={3} fill={TEAL} stroke={INK} strokeWidth={1.4} />
        <circle cx={-10} cy={16.5} r={3.4} fill={SKIN} stroke={INK} strokeWidth={1.3} />
      </g>
      <g transform={`rotate(${-armAngle} 10 -2)`}>
        <rect x={7} y={-4} width={6} height={19} rx={3} fill={TEAL} stroke={INK} strokeWidth={1.4} />
        <circle cx={10} cy={16.5} r={3.4} fill={SKIN} stroke={INK} strokeWidth={1.3} />
      </g>
      {/* head */}
      <circle cx={0} cy={-21} r={15} fill={SKIN} stroke={INK} strokeWidth={1.5} />
      <ellipse cx={-5} cy={-26} rx={4} ry={2} fill="#FFFFFF" opacity={0.4} />
      {/* hair tuft */}
      <path d="M -8 -33 Q -3 -39 2 -34 Q 6 -38 9 -32 Q 4 -35 0 -32 Q -4 -36 -8 -33 Z" fill="#3A2A1A" stroke={INK} strokeWidth={1.1} />
      {/* face: effort grows with phase */}
      <circle cx={-5} cy={-21} r={1.5} fill={INK} />
      <circle cx={5} cy={-21} r={1.5} fill={INK} />
      {phase > 0.55 ? (
        <ellipse cx={0} cy={-14.5} rx={3.2} ry={2.4} fill={INK} />
      ) : (
        <path d="M -3.5 -15 Q 0 -12 3.5 -15" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
      )}
      {/* blush */}
      <ellipse cx={-9} cy={-16.5} rx={2.4} ry={1.3} fill="#FF6B6B" opacity={0.4} />
      <ellipse cx={9} cy={-16.5} rx={2.4} ry={1.3} fill="#FF6B6B" opacity={0.4} />
    </g>
  )
}

interface IntenseExerciseSceneProps extends SceneProps {
  tapLabel: string
}

export function IntenseExerciseScene({ onDone, tapLabel }: IntenseExerciseSceneProps) {
  const surfaceRef = useRef<HTMLDivElement | null>(null)
  const doneFiredRef = useRef(false)
  const startedRef = useRef(false)
  const sim = useRef({
    t: 0, // time accumulator for hint pulse
    energy: 0, // current tap-driven energy, decays fast
    effort: 0, // cumulative progress toward done
    phase: 0, // jumping-jack cycle
    burst: -1,
    ripples: [] as Ripple[],
    sweat: 0,
  })

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt
    // Energy decays — keep tapping to keep the figure moving
    s.energy = clamp(s.energy - dt * 0.45, 0, 1)
    // The figure cycles faster the more energy it has
    s.phase += dt * (0.4 + s.energy * 3.2)
    // Effort accumulates only while there is energy
    if (!doneFiredRef.current) s.effort = clamp(s.effort + dt * s.energy * 0.115, 0, 1)

    s.ripples = s.ripples.filter((r) => r.life > 0)
    for (const r of s.ripples) r.life -= dt * 2.4

    if (s.effort >= 1 && !doneFiredRef.current) {
      doneFiredRef.current = true
      s.burst = 0
      onDone?.()
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.2)
  })

  const s = sim.current
  // 0..1 within a jack cycle (up & back down)
  const cycle = (Math.sin(s.phase * Math.PI * 2) + 1) / 2
  const bounce = Math.max(0, Math.sin(s.phase * Math.PI * 2)) * s.energy
  const pct = Math.round(s.effort * 100)

  const handleTap = (e: React.PointerEvent) => {
    const el = surfaceRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 200
    const y = ((e.clientY - rect.top) / rect.height) * 140
    const st = sim.current
    startedRef.current = true
    st.energy = clamp(st.energy + 0.22, 0, 1)
    st.ripples.push({ x, y, life: 1 })
    if (st.ripples.length > 12) st.ripples.shift()
  }

  // Show the "tap here" hint until the user makes their first tap
  const showTapHint = !startedRef.current && !doneFiredRef.current
  const hintPulse = (s.t * 1.4) % 1

  return (
    <div
      ref={surfaceRef}
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={handleTap}
    >
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* ground line */}
        <line x1={20} y1={120.5} x2={180} y2={120.5} stroke={INK} strokeWidth={1} opacity={0.15} />
        {/* motion lines when energetic */}
        {s.energy > 0.45 &&
          [-1, 1].map((side) => (
            <g key={side} opacity={(s.energy - 0.45) * 1.4} stroke={ACCENT} strokeWidth={1.6} strokeLinecap="round">
              <line x1={100 + side * 38} y1={62} x2={100 + side * 46} y2={58} />
              <line x1={100 + side * 40} y1={76} x2={100 + side * 49} y2={76} />
              <line x1={100 + side * 38} y1={90} x2={100 + side * 46} y2={94} />
            </g>
          ))}
        <JumpingJackFigure phase={cycle} bounce={bounce} />
        {/* sweat drops at high energy */}
        {s.energy > 0.7 && (
          <g opacity={(s.energy - 0.7) * 2.5}>
            <path d="M 82 52 q -2 4 0 5.5 q 2.4 1.6 3 -1.5 q 0.4 -2.5 -3 -4 Z" fill="#7DC4DE" stroke={INK} strokeWidth={0.8} />
            <path d="M 118 56 q 2 4 0 5.5 q -2.4 1.6 -3 -1.5 q -0.4 -2.5 3 -4 Z" fill="#7DC4DE" stroke={INK} strokeWidth={0.8} />
          </g>
        )}
        {/* tap ripples */}
        {s.ripples.map((r, i) => (
          <circle
            key={i}
            cx={r.x}
            cy={r.y}
            r={(1 - r.life) * 14 + 3}
            fill="none"
            stroke={ACCENT}
            strokeWidth={1.6}
            opacity={r.life * 0.7}
          />
        ))}
        {/* energy meter (instant) */}
        <g transform="translate(14 20)">
          <rect x={0} y={0} width={8} height={96} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={1.3} />
          <rect x={1.5} y={1.5 + 93 * (1 - s.energy)} width={5} height={93 * s.energy} rx={2.5} fill={ACCENT} />
          {/* lightning bolt marker */}
          <path d="M 5.5 102 L 1.5 108 L 4 108 L 2.5 113 L 6.5 107 L 4 107 Z" fill={ACCENT} stroke={INK} strokeWidth={0.8} />
        </g>
        {/* effort progress bar along the bottom */}
        <g transform="translate(30 130)">
          <rect x={0} y={0} width={140} height={6} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
          <rect x={1.2} y={1.2} width={137.6 * s.effort} height={3.6} rx={1.8} fill="#558B2F" />
        </g>
        {/* tap-here hint: pulsing rings + prompt, until the first tap */}
        {showTapHint && (
          <g opacity={0.85}>
            <circle cx={100} cy={70} r={30 + hintPulse * 16} fill="none" stroke={ACCENT} strokeWidth={2} opacity={(1 - hintPulse) * 0.6} />
            <circle
              cx={100}
              cy={70}
              r={30 + ((hintPulse + 0.5) % 1) * 16}
              fill="none"
              stroke={ACCENT}
              strokeWidth={1.6}
              opacity={(1 - ((hintPulse + 0.5) % 1)) * 0.5}
            />
            {/* tapping finger glyph */}
            <g transform="translate(118 96)">
              <circle cx={0} cy={0} r={7} fill="#FFFFFF" stroke={INK} strokeWidth={1.4} opacity={0.95} />
              <circle cx={0} cy={0} r={2.6} fill={ACCENT} />
            </g>
            <text
              x={100}
              y={112}
              textAnchor="middle"
              fontSize={9}
              fontWeight={800}
              fill={INK}
              opacity={0.8}
              stroke={CANVAS_BG}
              strokeWidth={2}
              style={{ letterSpacing: 1, paintOrder: "stroke" }}
            >
              {tapLabel.toUpperCase()}
            </text>
          </g>
        )}
        <ConfettiBurst cx={100} cy={60} progress={s.burst} />
      </svg>
      {/* live percentage chip (bottom-left, clear of the top instruction overlay) */}
      <div
        className="pointer-events-none absolute left-3 bottom-3 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
        style={{ borderColor: INK, color: INK, background: "rgba(255,255,255,0.7)" }}
      >
        {pct}%
      </div>
    </div>
  )
}
