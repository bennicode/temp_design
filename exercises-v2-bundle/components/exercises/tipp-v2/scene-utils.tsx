"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

// Brand / scene tokens (scene tones live only inside the SVG canvas)
export const INK = "#2F3336"
export const SKIN = "#F2C19B"
export const SKIN_SHADE = "#D89F76"
export const WATER = "#7DC4DE"
export const COOL_SKIN = "#A8CBE0"
export const CANVAS_BG = "#FFF9EA"
export const ACCENT = "#F4A340"
export const GREEN = "#558B2F"

export const CONFETTI_COLORS = ["#F4A340", "#0A7EA4", "#558B2F", "#FEECBA", "#FF6B6B"]

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function lerpHex(c1: string, c2: string, t: number): string {
  const p = (c: string) => [
    Number.parseInt(c.slice(1, 3), 16),
    Number.parseInt(c.slice(3, 5), 16),
    Number.parseInt(c.slice(5, 7), 16),
  ]
  const [r1, g1, b1] = p(c1)
  const [r2, g2, b2] = p(c2)
  const ch = (a: number, b: number) =>
    Math.round(lerp(a, b, clamp(t, 0, 1)))
      .toString(16)
      .padStart(2, "0")
  return `#${ch(r1, r2)}${ch(g1, g2)}${ch(b1, b2)}`
}

/**
 * ~30fps RAF ticker. Returns a frame counter so simulation state can live in
 * refs while the component re-renders at a steady, cheap cadence.
 */
export function useFrameTicker(active = true): number {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    if (!active) return
    let raf = 0
    let last = 0
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop)
      if (ts - last >= 33) {
        last = ts
        setFrame((f) => f + 1)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])
  return frame
}

/**
 * Runs a ~30fps simulation step (dt in seconds) and re-renders after each
 * step. Keeps mutation out of render so StrictMode double-renders are safe.
 */
export function useSimLoop(step: (dt: number) => void) {
  const [, setFrame] = useState(0)
  const stepRef = useRef(step)
  stepRef.current = step
  useEffect(() => {
    // setInterval (not RAF) so the simulation keeps real time even when the
    // view is occluded or RAF is throttled; substeps absorb long gaps.
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      let elapsed = Math.min(now - last, 5000)
      last = now
      while (elapsed > 0) {
        stepRef.current(Math.min(elapsed, 50) / 1000)
        elapsed -= 50
      }
      setFrame((f) => f + 1)
    }, 33)
    return () => clearInterval(id)
  }, [])
}

/** Capture the pointer, ignoring failures (e.g. synthetic events without an active pointer). */
export function capturePointer(e: React.PointerEvent) {
  try {
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  } catch {
    // no active pointer with this id — safe to ignore
  }
}

export interface PointerState {
  pos: { x: number; y: number }
  dragging: boolean
  onDown: (e: React.PointerEvent) => void
  onMove: (e: React.PointerEvent) => void
  onUp: (e: React.PointerEvent) => void
}

/** Pointer position normalized to 0..1 over the surface element. */
export function usePointer(surfaceRef: RefObject<HTMLElement | null>): PointerState {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 })
  const [dragging, setDragging] = useState(false)

  const update = (e: React.PointerEvent) => {
    const el = surfaceRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setPos({
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    })
  }

  return {
    pos,
    dragging,
    onDown: (e) => {
      capturePointer(e)
      setDragging(true)
      update(e)
    },
    onMove: (e) => {
      if (dragging) update(e)
    },
    onUp: () => setDragging(false),
  }
}

/** Brief, gentle confetti burst rendered as an SVG group. */
export function ConfettiBurst({ cx, cy, progress }: { cx: number; cy: number; progress: number }) {
  if (progress <= 0 || progress >= 1) return null
  const pieces = 14
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {Array.from({ length: pieces }).map((_, i) => {
        const ang = (i / pieces) * Math.PI * 2 + (i % 2) * 0.3
        const dist = progress * (26 + (i % 4) * 8)
        const x = Math.cos(ang) * dist
        const y = Math.sin(ang) * dist + progress * progress * 14
        return (
          <rect
            key={i}
            x={x - 1.6}
            y={y - 1.6}
            width={3.2}
            height={3.2}
            rx={i % 2 ? 1.6 : 0.6}
            fill={CONFETTI_COLORS[i % CONFETTI_COLORS.length]}
            opacity={1 - progress}
            transform={`rotate(${progress * 220 + i * 40} ${x} ${y})`}
          />
        )
      })}
    </g>
  )
}

/** Soft sparkles for quieter completion moments. */
export function SparkleBurst({ cx, cy, progress }: { cx: number; cy: number; progress: number }) {
  if (progress <= 0 || progress >= 1) return null
  const sparkles = 8
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {Array.from({ length: sparkles }).map((_, i) => {
        const ang = (i / sparkles) * Math.PI * 2 + 0.4
        const dist = progress * (18 + (i % 3) * 7)
        const x = Math.cos(ang) * dist
        const y = Math.sin(ang) * dist
        const r = (1 - progress) * (1.6 + (i % 2))
        return (
          <g key={i} opacity={1 - progress}>
            <line x1={x - r} y1={y} x2={x + r} y2={y} stroke={ACCENT} strokeWidth={1} strokeLinecap="round" />
            <line x1={x} y1={y - r} x2={x} y2={y + r} stroke={ACCENT} strokeWidth={1} strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}

export interface SceneProps {
  onDone?: () => void
}
