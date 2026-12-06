'use client'

// Draws what the tutor puts on the canvas. Only the block types in learn.ts exist;
// everything is plain React and SVG with the theme's colours, so nothing from the tutor runs as code.
import { ArrowRight, ArrowDown } from 'lucide-react'
import type { Canvas, CanvasBlock } from '@/backend/learn'
import { cn } from '@/lib/utils'

const SERIES = ['var(--primary)', 'var(--verified)', 'var(--stake)']

export function CanvasView({ canvas, className }: { canvas: Canvas; className?: string }) {
  return (
    <figure className={cn('rounded-md border border-border bg-card px-4 py-4', className)}>
      {canvas.title && <figcaption className="label mb-3">{canvas.title}</figcaption>}
      <div className="space-y-4">
        {canvas.blocks.map((b, i) => (
          <Block key={i} block={b} />
        ))}
      </div>
    </figure>
  )
}

function Block({ block: b }: { block: CanvasBlock }) {
  switch (b.type) {
    case 'text':
      return <p className="text-[14px] leading-relaxed">{b.text}</p>
    case 'highlight':
      return <p className="border-l-[3px] border-primary bg-primary/[0.06] px-3 py-2 text-[14px] font-semibold leading-snug">{b.text}</p>
    case 'formula':
      return <p className="num break-words rounded-[4px] bg-muted px-3 py-2.5 text-center text-[14px] leading-relaxed">{b.text}</p>
    case 'steps':
      return (
        <ol className="space-y-1.5">
          {b.items.map((it, i) => (
            <li key={i} className="grid grid-cols-[22px_1fr] gap-2 text-[14px] leading-snug">
              <span className="num mt-[1px] flex h-[18px] w-[18px] items-center justify-center rounded-full border border-foreground/40 text-[10px]">{i + 1}</span>
              {it}
            </li>
          ))}
        </ol>
      )
    case 'flow':
      return (
        <div className="flex flex-col items-stretch gap-1 sm:flex-row sm:flex-wrap sm:items-center">
          {b.nodes.map((n, i) => (
            <div key={i} className="flex flex-col items-center gap-1 sm:flex-row">
              <span className="rounded-[4px] border border-foreground/30 bg-background px-2.5 py-1.5 text-center text-[13px] leading-tight">{n}</span>
              {i < b.nodes.length - 1 && (
                <>
                  <ArrowDown className="h-3.5 w-3.5 text-muted-foreground sm:hidden" aria-hidden />
                  <ArrowRight className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" aria-hidden />
                </>
              )}
            </div>
          ))}
        </div>
      )
    case 'bars':
      return <Bars block={b} />
    case 'chart':
      return <Chart block={b} />
    case 'table':
      return (
        <div className="overflow-x-auto">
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
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className={cn('border-b border-border px-2 py-1.5', /^[-−+]?[\d.,%\s]+$/.test(c) && 'num text-right')}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'code':
      return (
        <pre className="num overflow-x-auto rounded-[4px] bg-foreground px-3 py-2.5 text-[12.5px] leading-relaxed text-background">
          <code aria-label={`${b.language} code`}>{b.code}</code>
        </pre>
      )
  }
}

const fmt = (v: number) => (Math.abs(v) >= 10_000 ? `${Math.round(v / 1000)}k` : Number.isInteger(v) ? String(v) : v.toFixed(Math.abs(v) < 10 ? 1 : 0))

function Bars({ block: b }: { block: Extract<CanvasBlock, { type: 'bars' }> }) {
  const max = Math.max(...b.items.map((i) => Math.abs(i.value)), 1)
  return (
    <div>
      {b.title && <div className="mb-2 text-[13px] font-semibold">{b.title}</div>}
      <ul className="space-y-1.5">
        {b.items.map((it, i) => (
          <li key={i} className="grid grid-cols-[minmax(70px,30%)_1fr_auto] items-center gap-2 text-[12.5px]">
            <span className="truncate text-muted-foreground">{it.label}</span>
            <span className="h-3 bg-muted">
              <span className={cn('block h-full', it.value < 0 ? 'bg-stake' : 'bg-primary')} style={{ width: `${(Math.abs(it.value) / max) * 100}%` }} />
            </span>
            <span className="num">{fmt(it.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Chart({ block: b }: { block: Extract<CanvasBlock, { type: 'chart' }> }) {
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
  return (
    <div>
      {b.title && <div className="mb-1 text-[13px] font-semibold">{b.title}</div>}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${b.title || 'Chart'}: ${b.series.map((s) => s.name).join(', ')}`}>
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
        {b.series.map((s, i) => (
          <g key={i}>
            <polyline
              points={s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')}
              fill="none"
              stroke={SERIES[i % SERIES.length]}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {(() => {
              const last = s.points[s.points.length - 1]
              return <circle cx={sx(last.x)} cy={sy(last.y)} r={2.8} fill={SERIES[i % SERIES.length]} />
            })()}
          </g>
        ))}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
        {b.series.map((s, i) => (
          <span key={i} className="inline-flex items-center gap-1.5">
            <span className="h-[3px] w-3.5" style={{ background: SERIES[i % SERIES.length] }} />
            {s.name}
            <span className="num text-foreground">{fmt(s.points[s.points.length - 1].y)}</span>
          </span>
        ))}
        {b.yLabel && <span className="ml-auto">{b.yLabel}</span>}
      </div>
    </div>
  )
}
