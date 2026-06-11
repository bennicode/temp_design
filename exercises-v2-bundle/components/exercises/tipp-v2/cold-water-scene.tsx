"use client"

import { useRef } from "react"
import {
  INK,
  SKIN,
  SKIN_SHADE,
  WATER,
  COOL_SKIN,
  CANVAS_BG,
  capturePointer,
  clamp,
  lerp,
  lerpHex,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "./scene-utils"

const SPOUT = { x: 100, y: 38 }
const STREAM_X = 114
const BASIN_Y = 118
// First-person: your hands enter from the bottom edge of the screen.
// Step 1: tap to open the water (stays open). Step 2: swipe up once —
// the hands park under the stream and stay there.
const WRIST_REST_Y = 137
const WRIST_UP_Y = 94
const SLEEVE = "#DCE3E8"

interface Droplet {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
}

function Faucet({ open, showTapHint, t }: { open: number; showTapHint: boolean; t: number }) {
  // Lever rotates as the tap opens
  const leverAngle = lerp(-38, 18, open)
  const pulse = (t * 1.4) % 1
  return (
    <g transform={`translate(${SPOUT.x} ${SPOUT.y})`}>
      {/* wall mount */}
      <rect x={-7} y={-30} width={14} height={6} rx={2} fill="#C7CCD0" stroke={INK} strokeWidth={1.3} />
      {/* vertical pipe */}
      <rect x={-4} y={-26} width={8} height={14} fill="#9DA3A8" stroke={INK} strokeWidth={1.3} />
      <rect x={-2.8} y={-26} width={1.6} height={14} fill="#FFFFFF" opacity={0.35} />
      {/* body */}
      <rect x={-12} y={-13} width={24} height={9} rx={4.5} fill="#C7CCD0" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={-5} cy={-10.5} rx={4.5} ry={1.4} fill="#FFFFFF" opacity={0.55} />
      {/* spout */}
      <path d="M 8 -9 Q 17 -9 17 -2 L 17 0 L 11 0 L 11 -3 Q 11 -4.5 8 -4.5 Z" fill="#9DA3A8" stroke={INK} strokeWidth={1.3} />
      {/* lever handle */}
      <g transform={`translate(-1 -13) rotate(${leverAngle})`}>
        <rect x={-2} y={-13} width={4} height={13} rx={2} fill={open > 0.5 ? "#7DC4DE" : "#C7CCD0"} stroke={INK} strokeWidth={1.3} />
        <circle cx={0} cy={-13} r={3.4} fill="#E8EBED" stroke={INK} strokeWidth={1.3} />
        <circle cx={-1} cy={-14} r={1} fill="#FFFFFF" opacity={0.7} />
      </g>
      {/* outlet */}
      <rect x={11.4} y={0} width={5.2} height={2.4} rx={1} fill="#6F767C" stroke={INK} strokeWidth={1} />
      {/* pulsing "tap me" ring around the lever until the water is on */}
      {showTapHint && (
        <circle cx={-1} cy={-23} r={6 + pulse * 7} fill="none" stroke={INK} strokeWidth={1.6} opacity={(1 - pulse) * 0.55} />
      )}
    </g>
  )
}

function WaterStream({ open, t, endY }: { open: number; t: number; endY: number }) {
  if (open < 0.05) return null
  const top = SPOUT.y + 2.5
  return (
    <g opacity={clamp(open, 0, 1)}>
      {[-2.2, 0, 2.2].map((dx, i) => (
        <line
          key={i}
          x1={STREAM_X + dx * 0.4}
          y1={top}
          x2={STREAM_X + dx}
          y2={endY}
          stroke={WATER}
          strokeWidth={i === 1 ? 2.6 : 1.6}
          strokeLinecap="round"
          strokeDasharray="5 3"
          strokeDashoffset={-((t * (26 + i * 5)) % 8)}
          opacity={i === 1 ? 0.95 : 0.65}
        />
      ))}
    </g>
  )
}

/**
 * One hand from the user's own point of view: back of the hand with four
 * fingers drawn as a single organic silhouette, thumb peeking on the inner
 * side, a pushed-up sleeve cuff, and the wrist exactly at the local origin.
 * `mirror` flips it for the other hand.
 */
function HandFirstPerson({ skin, shade, mirror }: { skin: string; shade: string; mirror: boolean }) {
  return (
    <g transform={mirror ? "scale(-1 1)" : undefined}>
      {/* thumb peeking out on the inner side, partly behind the palm */}
      <ellipse cx={-7} cy={-5.5} rx={2.5} ry={5} fill={skin} stroke={INK} strokeWidth={1.2} transform="rotate(16 -7 -5.5)" />
      {/* forearm */}
      <path d="M -6 -2 L -7.2 40 L 7.2 40 L 6 -2 Z" fill={skin} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M -3.6 2 L -4.2 26" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.25} strokeLinecap="round" />
      {/* pushed-up sleeve cuff at the bottom */}
      <path d="M -9 28 Q 0 25.5 9 28 L 9.8 52 L -9.8 52 Z" fill={SLEEVE} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M -8.6 31.5 Q 0 29.2 8.6 31.5" fill="none" stroke={INK} strokeWidth={0.8} opacity={0.3} />
      {/* hand + fingers as one organic silhouette (wrist at y=0) */}
      <path
        d="M -6.5 1.5
           L -6.9 -12.5
           L -6.9 -17.4
           Q -6.9 -19.6 -5.3 -19.6
           Q -3.7 -19.6 -3.7 -17.4
           L -3.7 -13.9
           Q -3.5 -13.1 -3.3 -13.9
           L -3.3 -20.6
           Q -3.3 -22.8 -1.7 -22.8
           Q -0.1 -22.8 -0.1 -20.6
           L -0.1 -13.9
           Q 0.1 -13.1 0.3 -13.9
           L 0.3 -19.9
           Q 0.3 -22 1.9 -22
           Q 3.5 -22 3.5 -19.9
           L 3.5 -13.9
           Q 3.7 -13.1 3.9 -13.9
           L 3.9 -16.6
           Q 3.9 -18.7 5.4 -18.7
           Q 6.9 -18.7 6.9 -16.6
           L 6.9 -12.5
           L 6.5 1.5
           Q 0 3.6 -6.5 1.5 Z"
        fill={skin}
        stroke={INK}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      {/* knuckle dimples */}
      {[-5.1, -1.7, 1.9, 5.2].map((kx, i) => (
        <path key={i} d={`M ${kx - 1} -11.6 Q ${kx} -12.8 ${kx + 1} -11.6`} fill="none" stroke={shade} strokeWidth={0.9} opacity={0.7} />
      ))}
      {/* soft highlight on the back of the hand */}
      <ellipse cx={-2.2} cy={-7} rx={3} ry={4.2} fill="#FFFFFF" opacity={0.25} />
      {/* outer-edge shading */}
      <path d="M 6.9 -12 Q 7.3 -5 6.5 1.5 L 4.6 2 Q 5.4 -5.5 5 -12 Z" fill={shade} opacity={0.4} />
      {/* wrist creases — where the water hits */}
      <line x1={-5.4} y1={3} x2={5.4} y2={3} stroke={INK} strokeWidth={0.9} opacity={0.38} />
      <line x1={-4.5} y1={5} x2={4.5} y2={5} stroke={INK} strokeWidth={0.7} opacity={0.2} />
    </g>
  )
}

/** Both hands side by side, wrists meeting under the stream. */
function Hands({ cool, wet, y }: { cool: number; wet: number; y: number }) {
  const skin = lerpHex(SKIN, COOL_SKIN, cool * 0.75)
  const shade = lerpHex(SKIN_SHADE, "#8FB3C9", cool * 0.75)
  return (
    <g transform={`translate(${STREAM_X} ${y})`}>
      <g transform="translate(-8 0)">
        <HandFirstPerson skin={skin} shade={shade} mirror />
      </g>
      <g transform="translate(8 0)">
        <HandFirstPerson skin={skin} shade={shade} mirror={false} />
      </g>
      {/* water sheet running off the wrists, down the forearms */}
      {wet > 0.05 && (
        <g opacity={wet}>
          <path d="M -3 2 Q -4.5 14 -5.5 28" stroke={WATER} strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.65} />
          <path d="M 3 2 Q 4.5 14 5.5 28" stroke={WATER} strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.65} />
          <path d="M 0 3 Q 0 16 0 30" stroke={WATER} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.5} />
        </g>
      )}
    </g>
  )
}

/** Expanding impact ripple where the stream bounces off the wrists. */
function ImpactSplash({ x, y, t, strength }: { x: number; y: number; t: number; strength: number }) {
  if (strength < 0.05) return null
  const phase = (t * 2.2) % 1
  return (
    <g opacity={strength}>
      <ellipse cx={x} cy={y} rx={3 + phase * 8} ry={1.2 + phase * 2.6} fill="none" stroke="#FFFFFF" strokeWidth={1.4} opacity={(1 - phase) * 0.9} />
      <ellipse cx={x} cy={y} rx={3 + ((phase + 0.5) % 1) * 8} ry={1.2 + ((phase + 0.5) % 1) * 2.6} fill="none" stroke={WATER} strokeWidth={1.2} opacity={(1 - ((phase + 0.5) % 1)) * 0.8} />
      <ellipse cx={x} cy={y} rx={3.2} ry={1.4} fill="#FFFFFF" opacity={0.85} />
    </g>
  )
}

function Basin() {
  return (
    <g>
      <ellipse cx={STREAM_X} cy={126} rx={52} ry={9} fill="#E8EBED" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={STREAM_X} cy={124} rx={44} ry={6.5} fill="#F6F8F9" stroke={INK} strokeWidth={1.1} />
      <circle cx={STREAM_X} cy={124.5} r={2.2} fill="#9DA3A8" stroke={INK} strokeWidth={1} />
    </g>
  )
}

/** Bobbing "swipe up" hint shown once the water is on, until the hands are up. */
function SwipeUpHint({ x, y, t }: { x: number; y: number; t: number }) {
  const bob = Math.sin(t * 3.2) * 2.5
  return (
    <g transform={`translate(${x} ${y + bob})`} opacity={0.65}>
      <line x1={0} y1={10} x2={0} y2={-6} stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M -4.5 -2 L 0 -7.5 L 4.5 -2" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

export function ColdWaterScene({ onDone }: SceneProps) {
  const surfaceRef = useRef<HTMLDivElement | null>(null)
  const doneFiredRef = useRef(false)
  const waterOnRef = useRef(false) // sticky: stays on after the first tap
  const draggingRef = useRef(false)
  const dragStartYRef = useRef(0) // normalized pointer y at drag start
  const dragStartLiftRef = useRef(0)
  const liftGoalRef = useRef(0) // sticky: hands park where the swipe leaves them
  const sim = useRef({
    open: 0,
    lift: 0,
    cool: 0,
    burst: -1,
    t: 0,
    droplets: [] as Droplet[],
  })

  const normY = (e: React.PointerEvent) => {
    const el = surfaceRef.current
    if (!el) return 0.5
    const rect = el.getBoundingClientRect()
    return clamp((e.clientY - rect.top) / rect.height, 0, 1)
  }

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt

    // Lever eases open once tapped — and stays open
    s.open = lerp(s.open, waterOnRef.current ? 1 : 0, 0.14)

    // Hands ease toward their (sticky) goal position
    s.lift = lerp(s.lift, liftGoalRef.current, 0.13)

    const wristY = lerp(WRIST_REST_Y, WRIST_UP_Y, s.lift)
    const inStream = s.open > 0.5 && s.lift > 0.72

    // Coolness builds while the wrists are under running water
    if (inStream) s.cool = clamp(s.cool + dt / 6, 0, 1)
    else if (!doneFiredRef.current) s.cool = clamp(s.cool - dt / 30, 0, 1)

    // Droplets: a gentle splash in the basin, an energetic bounce off the wrists
    if (s.open > 0.5) {
      if (inStream) {
        for (let i = 0; i < 2; i++) {
          if (Math.random() < 0.75) {
            const dir = Math.random() < 0.5 ? -1 : 1
            s.droplets.push({
              x: STREAM_X + dir * (2 + Math.random() * 3),
              y: wristY - 2,
              vx: dir * (18 + Math.random() * 38),
              vy: -(26 + Math.random() * 38),
              r: 1.1 + Math.random() * 0.9,
              life: 1,
            })
          }
        }
      } else if (Math.random() < 0.5) {
        s.droplets.push({
          x: STREAM_X + (Math.random() - 0.5) * 6,
          y: BASIN_Y + 2,
          vx: (Math.random() - 0.5) * 28,
          vy: -(12 + Math.random() * 18),
          r: 1.3,
          life: 1,
        })
      }
    }
    s.droplets = s.droplets.filter((d) => d.life > 0)
    for (const d of s.droplets) {
      d.x += d.vx * dt
      d.y += d.vy * dt
      d.vy += 110 * dt
      d.life -= dt * 1.9
    }
    if (s.droplets.length > 40) s.droplets.splice(0, s.droplets.length - 40)

    if (s.cool >= 1 && !doneFiredRef.current) {
      doneFiredRef.current = true
      s.burst = 0
      onDone?.()
    }
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.4)
  })

  const s = sim.current
  const pct = Math.round(s.cool * 100)
  const wristY = lerp(WRIST_REST_Y, WRIST_UP_Y, s.lift)
  const inStream = s.open > 0.5 && s.lift > 0.72
  const wet = inStream ? clamp((s.lift - 0.72) / 0.28, 0, 1) : 0
  // Stream stops at the wrists once the hands are underneath it
  const streamEndY = lerp(BASIN_Y, wristY - 2, clamp((s.lift - 0.45) / 0.55, 0, 1))
  const waterOn = waterOnRef.current
  const handsUp = liftGoalRef.current > 0.5

  return (
    <div
      ref={surfaceRef}
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={(e) => {
        capturePointer(e)
        // First tap opens the water — it stays running
        waterOnRef.current = true
        draggingRef.current = true
        dragStartYRef.current = normY(e)
        dragStartLiftRef.current = liftGoalRef.current
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return
        // Relative swipe: dragging up raises the hands
        const delta = (dragStartYRef.current - normY(e)) * 2.2
        liftGoalRef.current = clamp(dragStartLiftRef.current + delta, 0, 1)
      }}
      onPointerUp={() => {
        draggingRef.current = false
        // Hands park: snap under the stream or back to rest
        liftGoalRef.current = liftGoalRef.current > 0.45 ? 1 : 0
      }}
      onPointerCancel={() => {
        draggingRef.current = false
        liftGoalRef.current = liftGoalRef.current > 0.45 ? 1 : 0
      }}
    >
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* tiled wall hint */}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect key={`${r}-${c}`} x={c * 42 - 4} y={r * 26 - 6} width={40} height={24} rx={2} fill="none" stroke={INK} strokeWidth={0.5} opacity={0.07} />
          )),
        )}
        <Basin />
        {/* your hands, entering from the bottom of the screen */}
        <Hands cool={s.cool} wet={wet} y={wristY} />
        {/* the stream lands on the wrists (drawn over the hands) */}
        <WaterStream open={s.open} t={s.t} endY={streamEndY} />
        {/* impact ripple bouncing off the wrists */}
        <ImpactSplash x={STREAM_X} y={wristY - 2} t={s.t} strength={inStream ? s.open : 0} />
        {/* splash droplets */}
        {s.droplets.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={WATER} opacity={clamp(d.life, 0, 1) * 0.85} />
        ))}
        <Faucet open={s.open} showTapHint={!waterOn} t={s.t} />
        {/* step 2 hint: swipe up, once the water runs */}
        {waterOn && !handsUp && !doneFiredRef.current && <SwipeUpHint x={STREAM_X + 32} y={wristY - 26} t={s.t} />}
        {/* coolness meter */}
        <g transform="translate(14 20)">
          <rect x={0} y={0} width={8} height={96} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={1.3} />
          <rect x={1.5} y={1.5 + 93 * (1 - s.cool)} width={5} height={93 * s.cool} rx={2.5} fill={WATER} />
          {/* snowflake marker */}
          <g transform="translate(4 104)" stroke={INK} strokeWidth={1} strokeLinecap="round" opacity={0.7}>
            <line x1={-3} y1={0} x2={3} y2={0} />
            <line x1={0} y1={-3} x2={0} y2={3} />
            <line x1={-2.1} y1={-2.1} x2={2.1} y2={2.1} />
            <line x1={-2.1} y1={2.1} x2={2.1} y2={-2.1} />
          </g>
        </g>
        <SparkleBurst cx={STREAM_X} cy={WRIST_UP_Y} progress={s.burst} />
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
