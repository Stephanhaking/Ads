'use client'

// Draws what the tutor puts on the canvas. Only the block types in learn.ts exist;
// everything is plain React and SVG with the theme's colours, so nothing from the tutor runs as code.
//
// A new explanation plays like a whiteboard: blocks appear one after another, formulas are
// written left to right, lines are traced, bars grow, steps and boxes come in one at a time.
// "Replay" plays it again. With reduced motion turned on, everything is shown at once.
import { useState } from 'react'
import { motion, useReducedMotion, type MotionProps } from 'framer-motion'
import { ArrowRight, ArrowDown, RotateCcw } from 'lucide-react'
import type { Canvas, CanvasBlock } from '@/backend/learn'
import { Fig, FigIcon, figDuration } from './figures'
import { cn } from '@/lib/utils'

const SERIES = ['var(--primary)', 'var(--verified)', 'var(--stake)']
const EASE = [0.22, 1, 0.36, 1] as const

/** Seconds each block takes to draw, so the next one starts after it. */
function blockDuration(b: CanvasBlock): number {
  switch (b.type) {
    case 'steps':
      return 0.3 + b.items.length * 0.55
    case 'flow':
      return 0.3 + b.nodes.length * 0.45
    case 'bars':
      return 0.4 + b.items.length * 0.3 + 0.6
    case 'chart':
      return 0.4 + b.series.length * 0.6 + 1.2
    case 'table':
      return 0.3 + b.rows.length * 0.25
    case 'code':
      return 0.3 + Math.min(b.code.split('\n').length, 20) * 0.12
    case 'formula':
      return 1.1
    case 'funnel':
    case 'pictogram':
    case 'compare':
    case 'gauge':
    case 'cycle':
    case 'cards':
    case 'pie':
      return figDuration(b)
    default:
      return 0.8
  }
}

/** How long the whole canvas takes to draw. */
export function canvasDuration(canvas: Canvas): number {
  return canvas.blocks.reduce((t, b) => t + blockDuration(b), 0)
}

/** Motion props for an element that appears `delay` seconds in, or nothing when not animating. */
export type Anim = { on: boolean; at: (delay: number, from?: MotionProps['initial'], to?: MotionProps['animate'], duration?: number) => MotionProps }
const anim = (on: boolean, start: number): Anim => ({
  on,
  at: (delay, from = { opacity: 0, y: 6 }, to = { opacity: 1, y: 0 }, duration = 0.45) =>
    on ? { initial: from, animate: to, transition: { delay: start + delay, duration, ease: EASE } } : {},
})

/**
 * `step` puts the drawing under outside control (the live tutor): only the first `step` blocks are
 * shown, and each one draws itself as it appears, in time with the voice.
 */
export function CanvasView({
  canvas,
  className,
  animate = false,
  delay = 0,
  step,
}: {
  canvas: Canvas
  className?: string
  animate?: boolean
  delay?: number
  step?: number
}) {
  const reduced = useReducedMotion()
  // Each replay remounts the drawing so it plays from the start.
  const [run, setRun] = useState(0)
  const live = step !== undefined
  const on = (animate || run > 0 || live) && !reduced
  // A replay starts at once; the first play can wait for the words before it.
  const first = run > 0 ? 0 : delay
  const starts = canvas.blocks.map((_, i) => (live ? 0 : first + canvas.blocks.slice(0, i).reduce((sum, b) => sum + blockDuration(b), 0)))
  const blocks = live ? canvas.blocks.slice(0, step) : canvas.blocks
  return (
    <motion.figure
      {...(on && run === 0 && !live ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay, duration: 0.3 } } : {})}
      className={cn('rounded-md border border-border bg-card px-4 py-4', className)}
    >
      <div className="mb-3 flex items-center gap-2">
        {canvas.title && <figcaption className="label">{canvas.title}</figcaption>}
        {!reduced && !live && (
          <button
            onClick={() => setRun((r) => r + 1)}
            className="ml-auto inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Replay the drawing"
          >
            <RotateCcw className="h-3 w-3" /> Replay
          </button>
        )}
      </div>
      <div key={run} className="space-y-4">
        {blocks.map((b, i) => (
          <Block key={i} block={b} a={anim(on, starts[i])} />
        ))}
      </div>
    </motion.figure>
  )
}

function Block({ block: b, a }: { block: CanvasBlock; a: Anim }) {
  switch (b.type) {
    case 'text':
      return (
        <motion.p {...a.at(0)} className="text-[14px] leading-relaxed">
          {b.text}
        </motion.p>
      )
    case 'highlight':
      return (
        <motion.div {...a.at(0, { opacity: 0 }, { opacity: 1 }, 0.2)} className="relative overflow-hidden border-l-[3px] border-primary">
          {/* The marker sweeps across, then the words land on it. */}
          <motion.span
            aria-hidden
            className="absolute inset-0 origin-left bg-primary/[0.08]"
            {...a.at(0, { scaleX: 0 }, { scaleX: 1 }, 0.5)}
          />
          <motion.p {...a.at(0.3, { opacity: 0 }, { opacity: 1 })} className="relative px-3 py-2 text-[14px] font-semibold leading-snug">
            {b.text}
          </motion.p>
        </motion.div>
      )
    case 'formula':
      return (
        <motion.p
          {...a.at(0, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }, 1)}
          className="num break-words rounded-[4px] bg-muted px-3 py-2.5 text-center text-[14px] leading-relaxed"
        >
          {b.text}
        </motion.p>
      )
    case 'steps':
      return (
        <ol className="space-y-1.5">
          {b.items.map((it, i) => (
            <motion.li key={i} {...a.at(0.2 + i * 0.55, { opacity: 0, x: -8 }, { opacity: 1, x: 0 })} className="grid grid-cols-[22px_1fr] gap-2 text-[14px] leading-snug">
              <motion.span
                {...a.at(0.2 + i * 0.55, { scale: 0.4 }, { scale: 1 }, 0.35)}
                className="num mt-[1px] flex h-[18px] w-[18px] items-center justify-center rounded-full border border-foreground/40 text-[10px]"
              >
                {i + 1}
              </motion.span>
              {it}
            </motion.li>
          ))}
        </ol>
      )
    case 'flow':
      return (
        <div className="flex flex-col items-stretch gap-1 sm:flex-row sm:flex-wrap sm:items-center">
          {b.nodes.map((n, i) => (
            <div key={i} className="flex flex-col items-center gap-1 sm:flex-row">
              <motion.span
                {...a.at(0.2 + i * 0.45, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1 }, 0.35)}
                className={cn(
                  'rounded-[4px] border border-foreground/30 bg-background px-2.5 py-1.5 text-center text-[13px] leading-tight',
                  b.icons?.[i] && 'flex min-w-[84px] flex-col items-center gap-1 rounded-md px-3 py-2'
                )}
              >
                {b.icons?.[i] && <FigIcon name={b.icons[i]} className="h-6 w-6 text-primary" />}
                {n}
              </motion.span>
              {i < b.nodes.length - 1 && (
                <motion.span {...a.at(0.45 + i * 0.45, { opacity: 0 }, { opacity: 1 }, 0.25)} className="text-muted-foreground" aria-hidden>
                  <ArrowDown className="h-3.5 w-3.5 sm:hidden" />
                  <ArrowRight className="hidden h-3.5 w-3.5 sm:block" />
                </motion.span>
              )}
            </div>
          ))}
        </div>
      )
    case 'funnel':
    case 'pictogram':
    case 'compare':
    case 'gauge':
    case 'cycle':
    case 'cards':
    case 'pie':
      return <Fig block={b} a={a} />
    case 'bars':
      return <Bars block={b} a={a} />
    case 'chart':
      return <Chart block={b} a={a} />
    case 'table':
      return (
        <motion.div {...a.at(0, { opacity: 0 }, { opacity: 1 })} className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                {b.headers.map((h, i) => (
                  <th key={i} className="border-b border-foreground/30 px-2 py-1.5 text-left font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <motion.tr key={i} {...a.at(0.3 + i * 0.25, { opacity: 0, x: -6 }, { opacity: 1, x: 0 })}>
                  {r.map((c, j) => (
                    <td key={j} className={cn('border-b border-border px-2 py-1.5', /^[-−+]?[\d.,%\s]+$/.test(c) && 'num text-right')}>
                      {c}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )
    case 'code':
      return (
        <pre className="num overflow-x-auto rounded-[4px] bg-foreground px-3 py-2.5 text-[12.5px] leading-relaxed text-background">
          <code aria-label={`${b.language} code`}>
            {b.code.split('\n').map((line, i) => (
              <motion.span key={i} className="block min-h-[1.2em]" {...a.at(0.2 + Math.min(i, 20) * 0.12, { opacity: 0 }, { opacity: 1 }, 0.2)}>
                {line}
              </motion.span>
            ))}
          </code>
        </pre>
      )
  }
}

export const fmt = (v: number) => (Math.abs(v) >= 10_000 ? `${Math.round(v / 1000)}k` : Number.isInteger(v) ? String(v) : v.toFixed(Math.abs(v) < 10 ? 1 : 0))

function Bars({ block: b, a }: { block: Extract<CanvasBlock, { type: 'bars' }>; a: Anim }) {
  const max = Math.max(...b.items.map((i) => Math.abs(i.value)), 1)
  return (
    <div>
      {b.title && (
        <motion.div {...a.at(0)} className="mb-2 text-[13px] font-semibold">
          {b.title}
        </motion.div>
      )}
      <ul className="space-y-1.5">
        {b.items.map((it, i) => (
          <motion.li key={i} {...a.at(0.3 + i * 0.3, { opacity: 0 }, { opacity: 1 }, 0.25)} className="grid grid-cols-[minmax(70px,30%)_1fr_auto] items-center gap-2 text-[12.5px]">
            <span className="truncate text-muted-foreground">{it.label}</span>
            <span className="h-3 bg-muted">
              <motion.span
                className={cn('block h-full origin-left', it.value < 0 ? 'bg-stake' : 'bg-primary')}
                style={{ width: `${(Math.abs(it.value) / max) * 100}%` }}
                {...a.at(0.35 + i * 0.3, { scaleX: 0 }, { scaleX: 1 }, 0.7)}
              />
            </span>
            <motion.span {...a.at(0.9 + i * 0.3, { opacity: 0 }, { opacity: 1 }, 0.3)} className="num">
              {fmt(it.value)}
            </motion.span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

function Chart({ block: b, a }: { block: Extract<CanvasBlock, { type: 'chart' }>; a: Anim }) {
  const W = 320
  const H = 170
  const pad = { l: 38, r: 10, t: 8, b: 26 }
  const pts = b.series.flatMap((s) => s.points)
  const [x0, x1] = [Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x))]
  const y0 = Math.min(0, ...pts.map((p) => p.y))
  const y1 = Math.max(...pts.map((p) => p.y), y0 + 1)
  const sx = (x: number) => pad.l + ((x - x0) / (x1 - x0 || 1)) * (W - pad.l - pad.r)
  const sy = (y: number) => H - pad.b - ((y - y0) / (y1 - y0)) * (H - pad.t - pad.b)
  const yTicks = [y0, (y0 + y1) / 2, y1]
  const xTicks = [x0, (x0 + x1) / 2, x1]
  // Each series is traced after the previous one has started.
  const lineAt = (i: number) => 0.4 + i * 0.6
  return (
    <div>
      {b.title && (
        <motion.div {...a.at(0)} className="mb-1 text-[13px] font-semibold">
          {b.title}
        </motion.div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${b.title || 'Chart'}: ${b.series.map((s) => s.name).join(', ')}`}>
        <motion.g {...a.at(0.1, { opacity: 0 }, { opacity: 1 }, 0.4)}>
          {yTicks.map((t, i) => (
            <g key={i}>
              <line x1={pad.l} x2={W - pad.r} y1={sy(t)} y2={sy(t)} stroke="var(--border)" strokeDasharray={i === 0 ? undefined : '2 3'} />
              <text x={pad.l - 5} y={sy(t) + 3} textAnchor="end" fontSize="9" fill="var(--muted-foreground)" className="num">
                {fmt(t)}
              </text>
            </g>
          ))}
          {xTicks.map((t, i) => (
            <text key={i} x={sx(t)} y={H - pad.b + 12} textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'} fontSize="9" fill="var(--muted-foreground)" className="num">
              {fmt(t)}
            </text>
          ))}
          {b.xLabel && (
            <text x={W - pad.r} y={H - 2} textAnchor="end" fontSize="9" fill="var(--muted-foreground)">
              {b.xLabel}
            </text>
          )}
        </motion.g>
        {b.series.map((s, i) => {
          const last = s.points[s.points.length - 1]
          return (
            <g key={i}>
              <motion.polyline
                points={s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')}
                fill="none"
                stroke={SERIES[i % SERIES.length]}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                {...a.at(lineAt(i), { pathLength: 0 }, { pathLength: 1 }, 1.2)}
              />
              <motion.circle
                cx={sx(last.x)}
                cy={sy(last.y)}
                r={2.8}
                fill={SERIES[i % SERIES.length]}
                {...a.at(lineAt(i) + 1.15, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1 }, 0.25)}
              />
            </g>
          )
        })}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
        {b.series.map((s, i) => (
          <motion.span key={i} {...a.at(lineAt(i) + 1.2, { opacity: 0 }, { opacity: 1 }, 0.3)} className="inline-flex items-center gap-1.5">
            <span className="h-[3px] w-3.5" style={{ background: SERIES[i % SERIES.length] }} />
            {s.name}
            <span className="num text-foreground">{fmt(s.points[s.points.length - 1].y)}</span>
          </motion.span>
        ))}
        {b.yLabel && <span className="ml-auto">{b.yLabel}</span>}
      </div>
    </div>
  )
}
