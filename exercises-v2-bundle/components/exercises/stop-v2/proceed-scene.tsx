"use client"

import { useRef } from "react"
import {
  INK,
  CANVAS_BG,
  capturePointer,
  clamp,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "../tipp-v2/scene-utils"

const TEAL = "#0A7EA4"
const GREEN = "#558B2F"
const RED = "#E25555"

interface ProceedSceneProps extends SceneProps {
  tooFastLabel: string
  steadyLabel: string
}

// Quadratic bezier segments of the winding path (start bottom-left → flag top-right)
const SEGMENTS: Array<[number, number, number, number, number, number]> = [
  // [x0, y0, cx, cy, x1, y1]
  [26, 116, 64, 126, 92, 98],
  [92, 98, 118, 72, 96, 52],
  [96, 52, 76, 34, 122, 28],
  [122, 28, 158, 24, 166, 38],
]

const SAMPLES_PER_SEG = 26
const N = SEGMENTS.length * SAMPLES_PER_SEG
// Full path can't be traced faster than ~4.5 seconds
const MAX_IDX_PER_SEC = N / 4.5
const AHEAD_LIMIT = 12

function buildSamples(): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = []
  for (const [x0, y0, cx, cy, x1, y1] of SEGMENTS) {
    for (let i = 0; i < SAMPLES_PER_SEG; i++) {
      const t = i / (SAMPLES_PER_SEG - 1)
      const a = 1 - t
      pts.push({
        x: a * a * x0 + 2 * a * t * cx + t * t * x1,
        y: a * a * y0 + 2 * a * t * cy + t * t * y1,
      })
    }
  }
  return pts
}

const PATH_D = SEGMENTS.map(([x0, y0, cx, cy, x1, y1], i) => `${i === 0 ? `M ${x0} ${y0}` : ""} Q ${cx} ${cy} ${x1} ${y1}`).join(" ")

/**
 * P — Proceed mindfully. Trace the winding path to the goal with your finger
 * — but only a calm, steady pace moves you forward. Rushing ahead stalls the
 * walker until you come back to it.
 */
export function ProceedScene({ onDone, tooFastLabel, steadyLabel }: ProceedSceneProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const samplesRef = useRef<Array<{ x: number; y: number }> | null>(null)
  if (!samplesRef.current) samplesRef.current = buildSamples()

  const doneFiredRef = useRef(false)
  const downRef = useRef(false)
  const targetIdxRef = useRef(0)
  const sim = useRef({ t: 0, idx: 0, tooFast: 0, moving: 0, burst: -1 })

  const toSvg = (e: React.PointerEvent): { x: number; y: number } | null => {
    const svg = svgRef.current
    if (!svg) return null
    const ctm = svg.getScreenCTM()
    if (!ctm) return null
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(ctm.inverse())
    return { x: p.x, y: p.y }
  }

  const updateTarget = (e: React.PointerEvent) => {
    const p = toSvg(e)
    if (!p) return
    const samples = samplesRef.current!
    const idx = sim.current.idx
    // Search a window around the walker: a little behind, a stretch ahead
    const lo = Math.max(0, Math.floor(idx) - 6)
    const hi = Math.min(N - 1, Math.floor(idx) + 26)
    let best = -1
    let bestD = 15 // must be near the path at all
    for (let i = lo; i <= hi; i++) {
      const d = Math.hypot(samples[i].x - p.x, samples[i].y - p.y)
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    // Follow the pointer in both directions: sliding the finger back toward
    // the walker recovers from a "too fast" stall instead of locking it.
    if (best >= 0) targetIdxRef.current = best
  }

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt

    if (!doneFiredRef.current) {
      // The stall is a brief penalty, never a deadlock: while rushing the
      // target drifts back toward the walker until tracing can resume.
      if (targetIdxRef.current - s.idx > AHEAD_LIMIT) {
        targetIdxRef.current = Math.max(s.idx, targetIdxRef.current - 26 * dt)
      }
      const ahead = targetIdxRef.current - s.idx
      const rushing = ahead > AHEAD_LIMIT
      s.tooFast = clamp(s.tooFast + (rushing ? dt * 4 : -dt * 2.5), 0, 1)
      if (ahead > 0 && !rushing) {
        // Steady progress, capped at a calm pace. Also runs briefly after
        // release so the walker catches up to where the finger let go.
        s.idx = Math.min(s.idx + MAX_IDX_PER_SEC * dt, targetIdxRef.current)
        s.moving = downRef.current ? 1 : s.moving
      } else {
        s.moving = Math.max(0, s.moving - dt * 3)
      }
      if (s.idx >= N - 2) {
        doneFiredRef.current = true
        s.burst = 0
        onDone?.()
      }
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.2)
  })

  const s = sim.current
  const samples = samplesRef.current!
  const progress = doneFiredRef.current ? 1 : clamp(s.idx / (N - 1), 0, 1)
  const pct = Math.round(progress * 100)
  const walker = samples[Math.min(N - 1, Math.round(s.idx))]
  const showTooFast = s.tooFast > 0.5 && !doneFiredRef.current
  const showSteady = !showTooFast && s.moving > 0.5 && !doneFiredRef.current

  return (
    <div
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={(e) => {
        capturePointer(e)
        downRef.current = true
        updateTarget(e)
      }}
      onPointerMove={(e) => {
        if (downRef.current) updateTarget(e)
      }}
      onPointerUp={() => {
        downRef.current = false
        // Releasing mid-rush doesn't bank the rushed distance
        if (targetIdxRef.current - sim.current.idx > AHEAD_LIMIT) targetIdxRef.current = sim.current.idx
      }}
      onPointerCancel={() => {
        downRef.current = false
        if (targetIdxRef.current - sim.current.idx > AHEAD_LIMIT) targetIdxRef.current = sim.current.idx
      }}
    >
      <svg ref={svgRef} viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* scenery: a few tufts of grass + stones along the way */}
        <g stroke={GREEN} strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.5}>
          <path d="M 48 92 q -1 -5 -4 -7 M 48 92 q 1 -5 4 -6" />
          <path d="M 130 56 q -1 -5 -4 -7 M 130 56 q 1 -5 4 -6" />
          <path d="M 70 38 q -1 -5 -4 -7 M 70 38 q 1 -4 3 -6" />
        </g>
        <ellipse cx={118} cy={104} rx={5} ry={3} fill="#D8DCE0" stroke={INK} strokeWidth={1} opacity={0.6} />
        <ellipse cx={62} cy={62} rx={4} ry={2.5} fill="#D8DCE0" stroke={INK} strokeWidth={1} opacity={0.6} />

        {/* the path: dashed guide + filled progress */}
        <path d={PATH_D} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.08} />
        <path d={PATH_D} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="3 5" strokeLinecap="round" opacity={0.4} />
        <path
          d={PATH_D}
          fill="none"
          stroke={showTooFast ? RED : TEAL}
          strokeWidth={3.4}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${progress} 1`}
          opacity={0.9}
        />

        {/* start marker */}
        <circle cx={26} cy={116} r={4} fill="#FFFFFF" stroke={INK} strokeWidth={1.4} />

        {/* goal flag */}
        <g transform="translate(166 38)">
          <line x1={0} y1={0} x2={0} y2={-16} stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M 0 -16 L 12 -12.5 L 0 -9 Z" fill={doneFiredRef.current ? GREEN : "#F4A340"} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
          <circle cx={0} cy={1.5} r={2.4} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
        </g>

        {/* the walker dot (you, moving deliberately) */}
        <g transform={`translate(${walker.x} ${walker.y})`}>
          {!doneFiredRef.current && (
            <circle r={9 + ((s.t * 1.4) % 1) * 5} fill="none" stroke={showTooFast ? RED : TEAL} strokeWidth={1.2} opacity={(1 - ((s.t * 1.4) % 1)) * 0.45} />
          )}
          <circle r={6} fill={showTooFast ? RED : TEAL} stroke={INK} strokeWidth={1.5} />
          <circle cx={-1.6} cy={-1.8} r={1.5} fill="#FFFFFF" opacity={0.6} />
        </g>

        {/* pace feedback */}
        {showTooFast && (
          <text x={100} y={134} textAnchor="middle" fontSize={8} fontWeight={800} fill={RED} style={{ letterSpacing: 1 }}>
            {tooFastLabel.toUpperCase()}
          </text>
        )}
        {showSteady && (
          <text x={100} y={134} textAnchor="middle" fontSize={8} fontWeight={700} fill={GREEN} opacity={0.85} style={{ letterSpacing: 1 }}>
            {steadyLabel.toUpperCase()}
          </text>
        )}

        <SparkleBurst cx={166} cy={30} progress={s.burst} />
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
