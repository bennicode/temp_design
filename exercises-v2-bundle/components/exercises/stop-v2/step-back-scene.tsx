"use client"

import { useRef } from "react"
import {
  INK,
  SKIN,
  CANVAS_BG,
  capturePointer,
  clamp,
  lerp,
  lerpHex,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "../tipp-v2/scene-utils"

const STRESS_HOT = "#E25555"
const STRESS_CALM = "#E8A3A0"
const TEAL = "#0A7EA4"

/** Spiky stress blob — its agitation eases off with distance. */
function StressBlob({ x, y, r, agitation, t }: { x: number; y: number; r: number; agitation: number; t: number }) {
  const spikes = 11
  const points = Array.from({ length: spikes * 2 })
    .map((_, i) => {
      const a = (Math.PI * i) / spikes
      const wobble = Math.sin(t * 6 + i * 1.7) * 2.4 * agitation
      const radius = i % 2 === 0 ? r + r * 0.28 * agitation + wobble : r * 0.82
      return `${(x + Math.cos(a) * radius).toFixed(1)},${(y + Math.sin(a) * radius).toFixed(1)}`
    })
    .join(" ")
  const color = lerpHex(STRESS_CALM, STRESS_HOT, agitation)
  return (
    <g>
      <polygon points={points} fill={color} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" opacity={0.92} />
      {/* angry brows / calm eyes */}
      <g stroke={INK} strokeWidth={1.6} strokeLinecap="round">
        <line x1={x - r * 0.34} y1={y - r * 0.22 - agitation * 2} x2={x - r * 0.1} y2={y - r * 0.22 + agitation * 2} />
        <line x1={x + r * 0.34} y1={y - r * 0.22 - agitation * 2} x2={x + r * 0.1} y2={y - r * 0.22 + agitation * 2} />
      </g>
      <circle cx={x - r * 0.22} cy={y - r * 0.05} r={1.8} fill={INK} />
      <circle cx={x + r * 0.22} cy={y - r * 0.05} r={1.8} fill={INK} />
      {agitation > 0.4 ? (
        <path d={`M ${x - r * 0.22} ${y + r * 0.3} L ${x + r * 0.22} ${y + r * 0.3}`} stroke={INK} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      ) : (
        <path d={`M ${x - r * 0.2} ${y + r * 0.26} Q ${x} ${y + r * 0.4} ${x + r * 0.2} ${y + r * 0.26}`} stroke={INK} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      )}
    </g>
  )
}

/** Small chibi figure, taking a step back (legs mid-stride while moving). */
function Figure({ x, y, stride, relief }: { x: number; y: number; stride: number; relief: number }) {
  const legSwing = Math.sin(stride * Math.PI * 5) * 9 * clamp(Math.sin(stride * Math.PI), 0, 1)
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* head */}
      <circle cx={0} cy={-23} r={7.5} fill={SKIN} stroke={INK} strokeWidth={1.4} />
      <circle cx={2.4} cy={-24} r={1.1} fill={INK} />
      {/* relieved smile appears with distance */}
      <path
        d={relief > 0.5 ? "M 0.6 -20.6 Q 2.6 -19.4 4.4 -20.8" : "M 1 -20.4 L 4.2 -20.4"}
        stroke={INK}
        strokeWidth={1.1}
        strokeLinecap="round"
        fill="none"
      />
      {/* body */}
      <rect x={-5} y={-16} width={10} height={17} rx={4.5} fill={TEAL} stroke={INK} strokeWidth={1.4} />
      {/* arms relax down as relief grows */}
      <line x1={-4.5} y1={-12} x2={-8 - relief * 1.5} y2={-4 + relief * 3} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <line x1={4.5} y1={-12} x2={8 + relief * 1.5} y2={-4 + relief * 3} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      {/* legs stride while stepping back */}
      <g>
        <line x1={-2.5} y1={0} x2={-2.5 - legSwing} y2={9} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
        <line x1={2.5} y1={0} x2={2.5 + legSwing} y2={9} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
      </g>
    </g>
  )
}

function SwipeDownHint({ x, y, t }: { x: number; y: number; t: number }) {
  const bob = Math.sin(t * 3.2) * 2.5
  return (
    <g transform={`translate(${x} ${y + bob})`} opacity={0.6}>
      <line x1={0} y1={-10} x2={0} y2={6} stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M -4.5 2 L 0 7.5 L 4.5 2" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/**
 * T — Take a step back. The stressor looms huge right in front of you.
 * One swipe down (sticky) and the camera pulls back while the figure steps
 * away — with distance, the problem literally shrinks.
 */
export function StepBackScene({ onDone }: SceneProps) {
  const surfaceRef = useRef<HTMLDivElement | null>(null)
  const doneFiredRef = useRef(false)
  const draggingRef = useRef(false)
  const dragStartYRef = useRef(0)
  const dragStartDistRef = useRef(0)
  const distGoalRef = useRef(0) // sticky 0..1

  const sim = useRef({ t: 0, dist: 0, settled: 0, burst: -1 })

  const normY = (e: React.PointerEvent) => {
    const el = surfaceRef.current
    if (!el) return 0.5
    const rect = el.getBoundingClientRect()
    return clamp((e.clientY - rect.top) / rect.height, 0, 1)
  }

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt
    s.dist = lerp(s.dist, distGoalRef.current, 0.08)

    // Completion: hold the full distance briefly so the moment lands
    if (!doneFiredRef.current) {
      if (s.dist > 0.93) s.settled += dt
      else s.settled = 0
      if (s.settled > 0.9) {
        doneFiredRef.current = true
        s.burst = 0
        onDone?.()
      }
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.2)
  })

  const s = sim.current
  const pct = Math.round(clamp(s.dist, 0, 1) * 100)

  // Camera zoom-out centered on the scene
  const zoom = lerp(1.55, 0.92, s.dist)
  // The figure walks back (left), the blob stays put and shrinks
  const figX = lerp(96, 42, s.dist)
  const blobR = lerp(30, 16, s.dist)
  const agitation = clamp(1 - s.dist * 1.15, 0, 1)
  const hinted = distGoalRef.current > 0.05 || s.dist > 0.05

  return (
    <div
      ref={surfaceRef}
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={(e) => {
        capturePointer(e)
        draggingRef.current = true
        dragStartYRef.current = normY(e)
        dragStartDistRef.current = distGoalRef.current
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return
        // Swipe DOWN to step back
        const delta = (normY(e) - dragStartYRef.current) * 2.0
        distGoalRef.current = clamp(dragStartDistRef.current + delta, 0, 1)
      }}
      onPointerUp={() => {
        draggingRef.current = false
        distGoalRef.current = distGoalRef.current > 0.45 ? 1 : 0
      }}
      onPointerCancel={() => {
        draggingRef.current = false
        distGoalRef.current = distGoalRef.current > 0.45 ? 1 : 0
      }}
    >
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* world group — zooms out around its center */}
        <g transform={`translate(${100 - 100 * zoom} ${78 - 78 * zoom}) scale(${zoom})`}>
          {/* ground */}
          <line x1={-40} y1={104} x2={240} y2={104} stroke={INK} strokeWidth={1.4} opacity={0.5} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={-20 + i * 48} y1={104} x2={-30 + i * 48} y2={112} stroke={INK} strokeWidth={1} opacity={0.18} />
          ))}

          {/* stress blob, planted on the right */}
          <StressBlob x={142} y={76} r={blobR} agitation={agitation} t={s.t} />
          {/* stress radiance while close */}
          {agitation > 0.25 && (
            <g opacity={(agitation - 0.25) * 0.9}>
              {[0, 1, 2].map((i) => (
                <path
                  key={i}
                  d={`M ${142 + Math.cos(1.2 + i * 1.9) * (blobR + 9)} ${76 + Math.sin(1.2 + i * 1.9) * (blobR + 9)} l ${Math.cos(1.2 + i * 1.9) * 5} ${Math.sin(1.2 + i * 1.9) * 5}`}
                  stroke={STRESS_HOT}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              ))}
            </g>
          )}

          {/* breathing room arc grows with distance */}
          {s.dist > 0.15 && (
            <path
              d={`M ${figX + 16} 96 Q ${(figX + 142) / 2} ${96 - 26 * s.dist} ${142 - blobR - 6} 96`}
              fill="none"
              stroke={TEAL}
              strokeWidth={1.6}
              strokeDasharray="3 4"
              strokeLinecap="round"
              opacity={clamp((s.dist - 0.15) * 1.4, 0, 0.7)}
            />
          )}

          {/* you */}
          <Figure x={figX} y={95} stride={s.dist} relief={s.dist} />
        </g>

        {/* swipe-down hint */}
        {!hinted && !doneFiredRef.current && <SwipeDownHint x={100} y={124} t={s.t} />}

        <SparkleBurst cx={60} cy={70} progress={s.burst} />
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
