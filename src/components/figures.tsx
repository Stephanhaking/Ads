'use client'

// Figures for the tutor's board: pictures that explain at a glance (a funnel, a grid of people,
// two sides compared, a ring, a loop, picture cards, a pie). Plain React and SVG with the
// theme's colours; each one draws itself in when it appears.
import { motion } from 'framer-motion'
import {
  Atom, Banknote, BarChart3, BookOpen, Brain, Briefcase, Calendar, Camera, Car, Check, Circle, CircleHelp, Clock, Code,
  Coins, Droplet, Eye, Factory, Flag, Flame, Gift, Globe, GraduationCap, Hammer, Heart, House, Image as ImageIcon, Landmark,
  Laptop, Leaf, Lightbulb, Lock, Mail, MessageCircle, MousePointerClick, Music, Package, PenLine, Percent, Plane, Play,
  Rocket, Scale, Search, Shield, ShoppingCart, Smartphone, Star, Store, Sun, Target, ThumbsDown, ThumbsUp, TrendingDown,
  TrendingUp, TriangleAlert, Trophy, Truck, Type, User, Users, Video, Wallet, X, Zap, type LucideIcon,
} from 'lucide-react'
import type { CanvasBlock, CanvasIcon } from '@/backend/learn'
import { cn } from '@/lib/utils'
import type { Anim } from './canvas'

const ICONS: Record<CanvasIcon, LucideIcon> = {
  eye: Eye, click: MousePointerClick, play: Play, clock: Clock, user: User, users: Users, money: Banknote, coins: Coins,
  bank: Landmark, wallet: Wallet, cart: ShoppingCart, box: Package, truck: Truck, store: Store, up: TrendingUp,
  down: TrendingDown, chart: BarChart3, percent: Percent, target: Target, image: ImageIcon, text: Type, video: Video,
  phone: Smartphone, laptop: Laptop, code: Code, globe: Globe, search: Search, heart: Heart, star: Star, check: Check,
  cross: X, idea: Lightbulb, book: BookOpen, brain: Brain, school: GraduationCap, calendar: Calendar, fire: Flame,
  rocket: Rocket, lock: Lock, scale: Scale, warning: TriangleAlert, like: ThumbsUp, dislike: ThumbsDown,
  message: MessageCircle, music: Music, home: House, work: Briefcase, atom: Atom, leaf: Leaf, sun: Sun, water: Droplet,
  bolt: Zap, gift: Gift, flag: Flag, question: CircleHelp, pen: PenLine, mail: Mail, camera: Camera, car: Car,
  plane: Plane, factory: Factory, hammer: Hammer, shield: Shield, trophy: Trophy,
}

export function FigIcon({ name, className, strokeWidth }: { name: CanvasIcon | ''; className?: string; strokeWidth?: number }) {
  const I = name ? ICONS[name] : Circle
  return <I className={className} strokeWidth={strokeWidth} aria-hidden />
}

type Figure = Extract<CanvasBlock, { type: 'funnel' | 'pictogram' | 'compare' | 'gauge' | 'cycle' | 'cards' | 'pie' }>

export function figDuration(b: Figure): number {
  switch (b.type) {
    case 'funnel':
      return 0.3 + b.stages.length * 0.55
    case 'pictogram':
      return 2
    case 'compare':
      return 1.8
    case 'gauge':
      return 1.5
    case 'cycle':
      return 0.5 + b.nodes.length * 0.45
    case 'cards':
      return 0.3 + b.items.length * 0.4
    case 'pie':
      return 0.5 + b.items.length * 0.35
  }
}

const n = (v: number) => (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 2 }))
const pct = (v: number) => `${n(Math.round(v * 10) / 10)}%`
const TONE = { good: 'var(--verified)', bad: 'var(--stake)', neutral: 'var(--primary)' } as const
const SLICES = ['var(--primary)', 'var(--verified)', 'var(--pending)', 'var(--stake)', 'color-mix(in oklab, var(--primary) 45%, var(--background))', 'var(--muted-foreground)']

function Title({ text, a }: { text: string; a: Anim }) {
  if (!text) return null
  return (
    <motion.div {...a.at(0)} className="mb-2.5 text-[13px] font-semibold">
      {text}
    </motion.div>
  )
}

export function Fig({ block: b, a }: { block: Figure; a: Anim }) {
  switch (b.type) {
    case 'funnel':
      return <Funnel b={b} a={a} />
    case 'pictogram':
      return <Pictogram b={b} a={a} />
    case 'compare':
      return <Compare b={b} a={a} />
    case 'gauge':
      return <Gauge b={b} a={a} />
    case 'cycle':
      return <Cycle b={b} a={a} />
    case 'cards':
      return <Cards b={b} a={a} />
    case 'pie':
      return <Pie b={b} a={a} />
  }
}

// ── Funnel ──

function Funnel({ b, a }: { b: Extract<Figure, { type: 'funnel' }>; a: Anim }) {
  const top = Math.max(b.stages[0].value, 1)
  // Square-root widths keep a 4% stage visible next to a 100% one.
  const width = (v: number) => 30 + 70 * Math.sqrt(Math.min(1, v / top))
  return (
    <div>
      <Title text={b.title} a={a} />
      <div className="flex flex-col items-center">
        {b.stages.map((s, i) => {
          const w = width(s.value)
          const next = b.stages[i + 1]
          const wn = next ? width(next.value) : w * 0.9
          // A trapezoid from this width down to the next one.
          const inset = ((w - wn) / 2 / w) * 100
          return (
            <div key={i} className="flex w-full flex-col items-center">
              <motion.div
                {...a.at(0.2 + i * 0.55, { opacity: 0, scaleX: 0.3 }, { opacity: 1, scaleX: 1 }, 0.5)}
                style={{ width: `${w}%`, clipPath: `polygon(0 0, 100% 0, ${100 - inset}% 100%, ${inset}% 100%)`, background: `color-mix(in oklab, var(--primary) ${92 - i * 16}%, var(--background))` }}
                className="flex h-[54px] items-center justify-center gap-2 px-6 text-primary-foreground"
              >
                {s.icon && <FigIcon name={s.icon} className="h-5 w-5 shrink-0" />}
                <span className="truncate text-[13px] font-medium">{s.label}</span>
                <span className="num text-[13px] font-semibold">{n(s.value)}</span>
              </motion.div>
              {next && (
                <motion.div {...a.at(0.55 + i * 0.55, { opacity: 0 }, { opacity: 1 }, 0.3)} className="num my-1 rounded-full bg-muted px-2 py-0.5 text-[11.5px] text-muted-foreground">
                  ↓ {pct((next.value / Math.max(s.value, 1e-9)) * 100)} get through
                </motion.div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Pictogram ──

function Pictogram({ b, a }: { b: Extract<Figure, { type: 'pictogram' }>; a: Anim }) {
  // Small wholes are drawn one picture each; anything larger is scaled to 100.
  const count = b.whole <= 20 && Number.isInteger(b.whole) ? b.whole : 100
  const filled = (b.part / b.whole) * count
  const cols = count === 100 ? 20 : Math.min(count, 10)
  return (
    <div>
      <Title text={b.title} a={a} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} role="img" aria-label={`${n(b.part)} out of ${n(b.whole)}`}>
          {Array.from({ length: count }, (_, i) => {
            const fill = Math.max(0, Math.min(1, filled - i))
            return (
              <motion.span key={i} className="relative block h-[15px] w-[15px] sm:h-[17px] sm:w-[17px]" {...a.at(0.1 + i * 0.008, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1 }, 0.25)}>
                <FigIcon name={b.icon || 'user'} className="absolute inset-0 h-full w-full text-foreground/20" strokeWidth={2.2} />
                {fill > 0 && (
                  <motion.span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }} {...a.at(1 + i * 0.02, { opacity: 0 }, { opacity: 1 }, 0.3)}>
                    <FigIcon name={b.icon || 'user'} className="h-[15px] w-[15px] text-primary sm:h-[17px] sm:w-[17px]" strokeWidth={2.6} />
                  </motion.span>
                )}
              </motion.span>
            )
          })}
        </div>
        <motion.div {...a.at(1.3)} className="min-w-[120px] flex-1">
          <div className="num text-[28px] font-semibold leading-none text-primary">
            {n(Math.round(filled * 100) / 100)}
            <span className="text-[15px] text-muted-foreground"> / {count}</span>
          </div>
          {b.caption && <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">{b.caption}</p>}
        </motion.div>
      </div>
    </div>
  )
}

// ── Compare ──

function Compare({ b, a }: { b: Extract<Figure, { type: 'compare' }>; a: Anim }) {
  return (
    <div className="relative grid grid-cols-2 gap-3">
      {[b.left, b.right].map((side, i) => (
        <motion.div
          key={i}
          {...a.at(0.15 + i * 0.6, { opacity: 0, x: i ? 18 : -18 }, { opacity: 1, x: 0 }, 0.5)}
          className="rounded-md border p-3"
          style={{ borderColor: `color-mix(in oklab, ${TONE[side.tone]} 45%, transparent)`, background: `color-mix(in oklab, ${TONE[side.tone]} 6%, var(--card))` }}
        >
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in oklab, ${TONE[side.tone]} 16%, transparent)`, color: TONE[side.tone] }}>
              <FigIcon name={side.icon || (side.tone === 'good' ? 'check' : side.tone === 'bad' ? 'cross' : '')} className="h-[18px] w-[18px]" />
            </span>
            <span className="text-[13.5px] font-semibold leading-tight">{side.title}</span>
          </div>
          {side.points.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {side.points.map((p, j) => (
                <motion.li key={j} {...a.at(0.5 + i * 0.6 + j * 0.15, { opacity: 0 }, { opacity: 1 }, 0.3)} className="flex gap-1.5 text-[12.5px] leading-snug">
                  <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: TONE[side.tone] }} />
                  {p}
                </motion.li>
              ))}
            </ul>
          )}
        </motion.div>
      ))}
      <motion.span
        {...a.at(0.7, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }, 0.3)}
        className="num absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-[10.5px] font-semibold text-muted-foreground"
      >
        vs
      </motion.span>
    </div>
  )
}

// ── Gauge ──

function Gauge({ b, a }: { b: Extract<Figure, { type: 'gauge' }>; a: Anim }) {
  const share = b.value / b.max
  const R = 44
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 110 110" className="h-[118px] w-[118px] shrink-0 -rotate-90" role="img" aria-label={`${b.label}: ${n(b.value)} of ${n(b.max)}`}>
        <circle cx="55" cy="55" r={R} fill="none" stroke="var(--muted)" strokeWidth="11" />
        <motion.circle
          cx="55"
          cy="55"
          r={R}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="11"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${share} 1`}
          {...a.at(0.2, { strokeDasharray: '0 1' }, { strokeDasharray: `${share} 1` }, 1.1)}
        />
        <text x="55" y="55" transform="rotate(90 55 55)" textAnchor="middle" dominantBaseline="central" className="num" fontSize="22" fontWeight="600" fill="var(--foreground)">
          {b.max === 100 ? pct(b.value) : n(b.value)}
        </text>
      </svg>
      <motion.div {...a.at(0.9)} className="min-w-0">
        {b.label && <div className="text-[14px] font-semibold">{b.label}</div>}
        {b.max !== 100 && <div className="num text-[12px] text-muted-foreground">of {n(b.max)}</div>}
        {b.caption && <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{b.caption}</p>}
      </motion.div>
    </div>
  )
}

// ── Cycle ──

function Cycle({ b, a }: { b: Extract<Figure, { type: 'cycle' }>; a: Anim }) {
  const k = b.nodes.length
  const R = 36 // percent of the box
  const pos = (i: number) => {
    const ang = -Math.PI / 2 + (i / k) * Math.PI * 2
    return { x: 50 + Math.cos(ang) * R, y: 50 + Math.sin(ang) * R, ang }
  }
  // Arcs between neighbours, trimmed so they do not run under the pictures.
  const gap = Math.min(0.55, (Math.PI * 2) / k / 3.2)
  const arc = (i: number) => {
    const a0 = pos(i).ang + gap
    const a1 = pos(i + 1).ang - gap
    const p = (ang: number) => `${50 + Math.cos(ang) * R} ${50 + Math.sin(ang) * R}`
    return `M ${p(a0)} A ${R} ${R} 0 0 1 ${p(a1)}`
  }
  return (
    <div>
      <Title text={b.title} a={a} />
      <div className="relative mx-auto aspect-square w-full max-w-[330px]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          {b.nodes.map((_, i) => {
            // The arrowhead sits at the end of the arc, pointing along it (clockwise).
            const end = pos(i + 1).ang - gap
            const ex = 50 + Math.cos(end) * R
            const ey = 50 + Math.sin(end) * R
            const deg = (end * 180) / Math.PI + 90
            return (
              <g key={i}>
                <motion.path
                  d={arc(i)}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  {...a.at(0.55 + i * 0.45, { pathLength: 0, opacity: 0 }, { pathLength: 1, opacity: 1 }, 0.45)}
                />
                <motion.path
                  d="M -2.2 -1.8 L 0.6 0 L -2.2 1.8 Z"
                  fill="var(--primary)"
                  transform={`translate(${ex} ${ey}) rotate(${deg})`}
                  {...a.at(0.95 + i * 0.45, { opacity: 0 }, { opacity: 1 }, 0.2)}
                />
              </g>
            )
          })}
        </svg>
        {b.nodes.map((node, i) => {
          const p = pos(i)
          return (
            <motion.div
              key={i}
              {...a.at(0.3 + i * 0.45, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }, 0.35)}
              className="absolute flex w-[96px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 bg-card text-primary shadow-[0_0_0_4px_var(--card)]">
                <FigIcon name={node.icon} className="h-5 w-5" />
              </span>
              <span className="rounded bg-card/90 px-1 text-[11.5px] font-medium leading-tight">{node.label}</span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ── Cards ──

function Cards({ b, a }: { b: Extract<Figure, { type: 'cards' }>; a: Anim }) {
  return (
    <div className={cn('grid gap-2.5', b.items.length === 1 ? 'grid-cols-1' : b.items.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-4', b.items.length === 2 && 'sm:grid-cols-2')}>
      {b.items.map((it, i) => (
        <motion.div key={i} {...a.at(0.2 + i * 0.4, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, 0.4)} className="flex flex-col items-center rounded-md border border-border bg-background px-3 py-3 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FigIcon name={it.icon} className="h-[22px] w-[22px]" />
          </span>
          <span className="mt-2 text-[13.5px] font-semibold leading-tight">{it.label}</span>
          {it.note && <span className="mt-1 text-[12px] leading-snug text-muted-foreground">{it.note}</span>}
        </motion.div>
      ))}
    </div>
  )
}

// ── Pie ──

function Pie({ b, a }: { b: Extract<Figure, { type: 'pie' }>; a: Anim }) {
  const total = b.items.reduce((t, i) => t + i.value, 0)
  const R = 40
  const slices = b.items.map((it, i) => ({
    ...it,
    share: it.value / total,
    start: b.items.slice(0, i).reduce((t, x) => t + x.value, 0) / total,
    color: SLICES[i % SLICES.length],
  }))
  return (
    <div>
      <Title text={b.title} a={a} />
      <div className="flex flex-wrap items-center gap-5">
        <svg viewBox="0 0 110 110" className="h-[128px] w-[128px] shrink-0 -rotate-90" role="img" aria-label={b.items.map((i) => `${i.label} ${pct((i.value / total) * 100)}`).join(', ')}>
          {slices.map((s, i) => (
            <motion.circle
              key={i}
              cx="55"
              cy="55"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth="18"
              pathLength={1}
              strokeDasharray={`${Math.max(0, s.share - 0.006)} 1`}
              strokeDashoffset={-s.start}
              {...a.at(0.3 + i * 0.35, { strokeDasharray: '0 1' }, { strokeDasharray: `${Math.max(0, s.share - 0.006)} 1` }, 0.5)}
            />
          ))}
        </svg>
        <ul className="min-w-[140px] flex-1 space-y-1.5">
          {slices.map((s, i) => (
            <motion.li key={i} {...a.at(0.4 + i * 0.35, { opacity: 0, x: -6 }, { opacity: 1, x: 0 }, 0.3)} className="flex items-center gap-2 text-[13px]">
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate">{s.label}</span>
              <span className="num text-muted-foreground">{pct(s.share * 100)}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  )
}
