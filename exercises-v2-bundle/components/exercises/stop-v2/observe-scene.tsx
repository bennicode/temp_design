"use client"

import { useRef, useState } from "react"
import {
  INK,
  SKIN,
  CANVAS_BG,
  useSimLoop,
  SparkleBurst,
  type SceneProps,
} from "../tipp-v2/scene-utils"

const TEAL = "#0A7EA4"
const ACCENT = "#F4A340"
const GREEN = "#558B2F"
const RED = "#E25555"

interface ObserveSceneProps extends SceneProps {
  insideLabel: string
  outsideLabel: string
  insideItems: string[] // [heartbeat, thoughts, breath]
  outsideItems: string[] // [light, sounds, ground]
}

interface Spot {
  id: string
  x: number
  y: number
  color: string
  label: string
  labelX: number
  labelY: number
  anchor: "start" | "middle" | "end"
}

/**
 * O — Observe. A calm split scene: you on the left, the world on the right.
 * Six softly pulsing points — three inside (heartbeat, thoughts, breath),
 * three outside (light, sounds, ground). Tap each one to notice it; noticed
 * points settle and name themselves. No judging — just noticing.
 */
export function ObserveScene({ onDone, insideLabel, outsideLabel, insideItems, outsideItems }: ObserveSceneProps) {
  const doneFiredRef = useRef(false)
  const [noticed, setNoticed] = useState<Record<string, boolean>>({})
  const sim = useRef({ t: 0, burst: -1 })

  const spots: Spot[] = [
    // inside (on the figure, left half)
    { id: "thoughts", x: 72, y: 19, color: TEAL, label: insideItems[1] ?? "", labelX: 72, labelY: 34, anchor: "middle" },
    { id: "heart", x: 46, y: 60, color: RED, label: insideItems[0] ?? "", labelX: 38, labelY: 62, anchor: "end" },
    { id: "breath", x: 52, y: 78, color: TEAL, label: insideItems[2] ?? "", labelX: 44, labelY: 80, anchor: "end" },
    // outside (environment, right half)
    { id: "light", x: 174, y: 50, color: ACCENT, label: outsideItems[0] ?? "", labelX: 174, labelY: 64, anchor: "middle" },
    { id: "sounds", x: 128, y: 66, color: TEAL, label: outsideItems[1] ?? "", labelX: 128, labelY: 86, anchor: "middle" },
    { id: "ground", x: 138, y: 112, color: GREEN, label: outsideItems[2] ?? "", labelX: 138, labelY: 100, anchor: "middle" },
  ]

  const count = spots.filter((sp) => noticed[sp.id]).length

  useSimLoop((dt) => {
    const s = sim.current
    s.t += dt
    if (s.burst >= 0 && s.burst < 1) s.burst = Math.min(1, s.burst + dt * 1.2)
  })

  const notice = (id: string) => {
    if (doneFiredRef.current || noticed[id]) return
    setNoticed((prev) => {
      const next = { ...prev, [id]: true }
      if (spots.every((sp) => next[sp.id]) && !doneFiredRef.current) {
        doneFiredRef.current = true
        sim.current.burst = 0
        onDone?.()
      }
      return next
    })
  }

  const s = sim.current
  const pulse = (phase: number) => 1 + Math.sin(s.t * 2.6 + phase) * 0.18

  return (
    <div className="relative h-full w-full touch-none select-none overflow-hidden">
      <svg viewBox="0 0 200 140" className="h-full w-full" style={{ background: CANVAS_BG }} preserveAspectRatio="xMidYMid meet">
        {/* gentle divider between inside & outside */}
        <line x1={92} y1={14} x2={92} y2={126} stroke={INK} strokeWidth={1} strokeDasharray="2 5" opacity={0.2} />
        <text x={48} y={10} textAnchor="middle" fontSize={7} fontWeight={700} fill={INK} opacity={0.45} style={{ letterSpacing: 2 }}>
          {insideLabel.toUpperCase()}
        </text>
        <text x={148} y={10} textAnchor="middle" fontSize={7} fontWeight={700} fill={INK} opacity={0.45} style={{ letterSpacing: 2 }}>
          {outsideLabel.toUpperCase()}
        </text>

        {/* ===== left: you (calm seated silhouette) ===== */}
        <g>
          {/* head */}
          <circle cx={52} cy={30} r={11} fill={SKIN} stroke={INK} strokeWidth={1.5} />
          {/* closed, observing eyes */}
          <path d="M 47.5 30.5 Q 49 32 50.5 30.5" stroke={INK} strokeWidth={1.1} fill="none" strokeLinecap="round" />
          <path d="M 53.5 30.5 Q 55 32 56.5 30.5" stroke={INK} strokeWidth={1.1} fill="none" strokeLinecap="round" />
          {/* body */}
          <path d="M 41 47 Q 52 41 63 47 L 65 86 Q 52 92 39 86 Z" fill={TEAL} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" opacity={0.9} />
          {/* crossed legs base */}
          <ellipse cx={52} cy={92} rx={22} ry={7} fill={SKIN} stroke={INK} strokeWidth={1.5} />
          {/* thought bubble trail up to the thoughts point */}
          <circle cx={61.5} cy={25} r={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={1} opacity={0.7} />
          <circle cx={66} cy={22} r={2.1} fill="#FFFFFF" stroke={INK} strokeWidth={1} opacity={0.7} />
        </g>

        {/* ===== right: the world ===== */}
        <g>
          {/* hanging lamp */}
          <line x1={174} y1={14} x2={174} y2={22} stroke={INK} strokeWidth={1.3} />
          <path d="M 164 32 Q 174 16 184 32 Z" fill={ACCENT} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          <circle cx={174} cy={35} r={3} fill="#FFF3C9" stroke={INK} strokeWidth={1.2} />
          {/* light rays */}
          <g stroke={ACCENT} strokeWidth={1} strokeLinecap="round" opacity={noticed["light"] ? 0.8 : 0.35}>
            <line x1={163} y1={40} x2={160} y2={44} />
            <line x1={185} y1={40} x2={188} y2={44} />
          </g>
          {/* sound waves */}
          <g stroke={TEAL} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={noticed["sounds"] ? 0.9 : 0.4}>
            <path d="M 112 60 Q 116 66 112 72" />
            <path d="M 118 56 Q 124 66 118 76" />
          </g>
          {/* ground with little plant */}
          <line x1={104} y1={120} x2={196} y2={120} stroke={INK} strokeWidth={1.4} opacity={0.6} />
          <path d="M 164 120 Q 162 112 156 109 M 164 120 Q 165 111 171 107" stroke={GREEN} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={noticed["ground"] ? 0.95 : 0.5} />
        </g>

        {/* ===== observation points ===== */}
        {spots.map((sp, i) => {
          const isNoticed = !!noticed[sp.id]
          const r = isNoticed ? 5 : 5.5 * pulse(i * 1.3)
          return (
            <g
              key={sp.id}
              onPointerDown={() => notice(sp.id)}
              style={{ cursor: "pointer" }}
            >
              {/* generous invisible hit area */}
              <circle cx={sp.x} cy={sp.y} r={14} fill="transparent" />
              {/* pulsing halo until noticed */}
              {!isNoticed && (
                <circle cx={sp.x} cy={sp.y} r={r + 4 + ((s.t * 1.5 + i) % 1) * 6} fill="none" stroke={sp.color} strokeWidth={1.2} opacity={(1 - ((s.t * 1.5 + i) % 1)) * 0.5} />
              )}
              <circle cx={sp.x} cy={sp.y} r={r} fill={isNoticed ? sp.color : "#FFFFFF"} stroke={isNoticed ? INK : sp.color} strokeWidth={1.6} opacity={isNoticed ? 0.95 : 0.9} />
              {isNoticed ? (
                <path
                  d={`M ${sp.x - 2.2} ${sp.y} L ${sp.x - 0.6} ${sp.y + 1.8} L ${sp.x + 2.4} ${sp.y - 1.8}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <circle cx={sp.x} cy={sp.y} r={1.6} fill={sp.color} />
              )}
              {/* label appears once noticed */}
              {isNoticed && (
                <text
                  x={sp.labelX}
                  y={sp.labelY}
                  textAnchor={sp.anchor}
                  fontSize={4.5}
                  fontWeight={700}
                  fill={INK}
                  opacity={0.85}
                  stroke={CANVAS_BG}
                  strokeWidth={1.6}
                  style={{ paintOrder: "stroke" }}
                >
                  {sp.label}
                </text>
              )}
            </g>
          )
        })}

        <SparkleBurst cx={100} cy={66} progress={s.burst} />
      </svg>

      <div
        className="pointer-events-none absolute right-3 top-3 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
        style={{ borderColor: INK, color: INK, background: "rgba(255,255,255,0.7)" }}
      >
        {count}/6
      </div>
    </div>
  )
}
