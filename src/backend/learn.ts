// Self-study: types, the illustrative canvas and the knowledge-map rules.
// Tutors (AI or the built-in course) only *judge* answers; these rules decide
// how much a concept's mastery moves and how it fades over time.

export const LEARN_LIMITS = {
  maxTopics: 8,
  messageChars: 1000,
  messagesPerDay: 200,
  historyForTutor: 24,
  messagesInSnapshot: 60,
  reply: 1800,
  title: 70,
  summary: 240,
  stages: { min: 2, max: 5 },
  concepts: { min: 2, max: 6 },
  label: 60,
  projectBrief: 400,
  assessmentsPerTurn: 3,
}

// ── Roadmap ──────────────────────────────────────────────────────────

export type Concept = { id: string; label: string }
export type Stage = { title: string; goal: string; concepts: Concept[]; project: string }
export type Roadmap = { title: string; summary: string; stages: Stage[] }

const clip = (s: unknown, n: number) => {
  const t = typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : ''
  return t.length <= n ? t : `${t.slice(0, n - 1).trimEnd()}…`
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'concept'

/** Normalises a roadmap from any tutor; null if it is not usable. Concept ids are unique slugs. */
export function validateRoadmap(d: unknown): Roadmap | null {
  if (!d || typeof d !== 'object') return null
  const o = d as Record<string, unknown>
  if (!Array.isArray(o.stages)) return null
  const seen = new Set<string>()
  const stages: Stage[] = []
  for (const raw of o.stages.slice(0, LEARN_LIMITS.stages.max)) {
    if (!raw || typeof raw !== 'object') continue
    const st = raw as Record<string, unknown>
    const concepts: Concept[] = []
    for (const c of Array.isArray(st.concepts) ? st.concepts.slice(0, LEARN_LIMITS.concepts.max) : []) {
      const label = clip(typeof c === 'string' ? c : (c as Record<string, unknown>)?.label, LEARN_LIMITS.label)
      if (label.length < 2) continue
      let id = slug(typeof c === 'object' && c && typeof (c as Concept).id === 'string' ? (c as Concept).id : label)
      if (seen.has(id)) id = slug(label)
      for (let i = 2; seen.has(id); i++) id = `${slug(label)}-${i}`
      seen.add(id)
      concepts.push({ id, label })
    }
    const title = clip(st.title, LEARN_LIMITS.title)
    if (!title || concepts.length < LEARN_LIMITS.concepts.min) continue
    stages.push({ title, goal: clip(st.goal, LEARN_LIMITS.summary), concepts, project: clip(st.project, LEARN_LIMITS.projectBrief) })
  }
  const title = clip(o.title, LEARN_LIMITS.title)
  if (!title || stages.length < LEARN_LIMITS.stages.min) return null
  return { title, summary: clip(o.summary, LEARN_LIMITS.summary), stages }
}

export const allConcepts = (r: Roadmap) => r.stages.flatMap((s) => s.concepts)

// ── Canvas: what the tutor draws next to the conversation ────────────

/** Pictures the tutor can put in a figure. Anything else is drawn as a plain dot. */
export const CANVAS_ICONS = [
  'eye', 'click', 'play', 'clock', 'user', 'users', 'money', 'coins', 'bank', 'wallet', 'cart', 'box', 'truck', 'store',
  'up', 'down', 'chart', 'percent', 'target', 'image', 'text', 'video', 'phone', 'laptop', 'code', 'globe', 'search',
  'heart', 'star', 'check', 'cross', 'idea', 'book', 'brain', 'school', 'calendar', 'fire', 'rocket', 'lock', 'scale',
  'warning', 'like', 'dislike', 'message', 'music', 'home', 'work', 'atom', 'leaf', 'sun', 'water', 'bolt', 'gift',
  'flag', 'question', 'pen', 'mail', 'camera', 'car', 'plane', 'factory', 'hammer', 'shield', 'trophy',
] as const
export type CanvasIcon = (typeof CANVAS_ICONS)[number]
type Tone = 'good' | 'bad' | 'neutral'
export type CompareSide = { title: string; icon: CanvasIcon | ''; tone: Tone; points: string[] }

export type CanvasBlock =
  | { type: 'text'; text: string }
  | { type: 'highlight'; text: string }
  | { type: 'formula'; text: string }
  | { type: 'steps'; items: string[] }
  | { type: 'flow'; nodes: string[]; icons?: (CanvasIcon | '')[] }
  /** A funnel: each stage narrower than the last, with the share that gets through. */
  | { type: 'funnel'; title: string; stages: { label: string; value: number; icon: CanvasIcon | '' }[] }
  /** "part out of whole" drawn as a grid of little pictures (100 of them, or fewer). */
  | { type: 'pictogram'; title: string; icon: CanvasIcon | ''; part: number; whole: number; caption: string }
  /** Two sides next to each other: before/after, weak/strong, A/B. */
  | { type: 'compare'; left: CompareSide; right: CompareSide }
  /** One value on a ring, e.g. 40% of the video watched. */
  | { type: 'gauge'; label: string; value: number; max: number; caption: string }
  /** A loop: each step feeds the next and the last feeds the first. */
  | { type: 'cycle'; title: string; nodes: { label: string; icon: CanvasIcon | '' }[] }
  /** Picture cards: a few ideas side by side, each with a picture and a short note. */
  | { type: 'cards'; items: { icon: CanvasIcon | ''; label: string; note: string }[] }
  /** Parts of a whole, as a ring cut in slices. */
  | { type: 'pie'; title: string; items: { label: string; value: number }[] }
  | { type: 'bars'; title: string; items: { label: string; value: number }[] }
  | { type: 'chart'; title: string; xLabel: string; yLabel: string; series: { name: string; points: { x: number; y: number }[] }[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'code'; language: string; code: string }

export type Canvas = { title: string; blocks: CanvasBlock[] }

const MAX_BLOCKS = 6
const icon = (v: unknown): CanvasIcon | '' => ((CANVAS_ICONS as readonly string[]).includes(v as string) ? (v as CanvasIcon) : '')
const tone = (v: unknown): Tone => (v === 'good' || v === 'bad' ? v : 'neutral')
const rec = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const strs = (v: unknown, max: number, len: number) =>
  (Array.isArray(v) ? v : [])
    .map((x) => clip(x, len))
    .filter(Boolean)
    .slice(0, max)

/** Keeps only blocks the client can draw, with sane sizes. Null when nothing drawable is left. */
export function validateCanvas(d: unknown): Canvas | null {
  if (!d || typeof d !== 'object') return null
  const o = d as Record<string, unknown>
  const blocks: CanvasBlock[] = []
  for (const raw of Array.isArray(o.blocks) ? o.blocks : []) {
    if (blocks.length >= MAX_BLOCKS) break
    if (!raw || typeof raw !== 'object') continue
    const b = raw as Record<string, unknown>
    switch (b.type) {
      case 'text':
      case 'highlight':
      case 'formula': {
        const text = clip(b.text, b.type === 'formula' ? 120 : 400)
        if (text) blocks.push({ type: b.type, text })
        break
      }
      case 'steps': {
        const items = strs(b.items, 8, 160)
        if (items.length) blocks.push({ type: 'steps', items })
        break
      }
      case 'flow': {
        const nodes = strs(b.nodes, 6, 40)
        const icons = (Array.isArray(b.icons) ? b.icons : []).slice(0, nodes.length).map(icon)
        if (nodes.length >= 2) blocks.push(icons.some(Boolean) ? { type: 'flow', nodes, icons } : { type: 'flow', nodes })
        break
      }
      case 'funnel': {
        const stages = (Array.isArray(b.stages) ? b.stages : [])
          .map((x) => ({ label: clip(rec(x).label, 40), value: num(rec(x).value), icon: icon(rec(x).icon) }))
          .filter((x): x is { label: string; value: number; icon: CanvasIcon | '' } => !!x.label && x.value !== null && x.value >= 0)
          .slice(0, 5)
        if (stages.length >= 2) blocks.push({ type: 'funnel', title: clip(b.title, 80), stages })
        break
      }
      case 'pictogram': {
        const part = num(b.part)
        const whole = num(b.whole)
        if (part !== null && whole !== null && whole > 0 && part >= 0 && part <= whole)
          blocks.push({ type: 'pictogram', title: clip(b.title, 80), icon: icon(b.icon), part, whole, caption: clip(b.caption, 120) })
        break
      }
      case 'compare': {
        const side = (v: unknown): CompareSide | null => {
          const o = rec(v)
          const title = clip(o.title, 60)
          return title ? { title, icon: icon(o.icon), tone: tone(o.tone), points: strs(o.points, 4, 90) } : null
        }
        const left = side(b.left)
        const right = side(b.right)
        if (left && right) blocks.push({ type: 'compare', left, right })
        break
      }
      case 'gauge': {
        const value = num(b.value)
        const max = num(b.max) ?? 100
        if (value !== null && max > 0) blocks.push({ type: 'gauge', label: clip(b.label, 40), value: Math.min(max, Math.max(0, value)), max, caption: clip(b.caption, 120) })
        break
      }
      case 'cycle': {
        const nodes = (Array.isArray(b.nodes) ? b.nodes : [])
          .map((x) => ({ label: clip(rec(x).label, 32), icon: icon(rec(x).icon) }))
          .filter((x) => x.label)
          .slice(0, 6)
        if (nodes.length >= 3) blocks.push({ type: 'cycle', title: clip(b.title, 80), nodes })
        break
      }
      case 'cards': {
        const items = (Array.isArray(b.items) ? b.items : [])
          .map((x) => ({ icon: icon(rec(x).icon), label: clip(rec(x).label, 40), note: clip(rec(x).note, 120) }))
          .filter((x) => x.label)
          .slice(0, 4)
        if (items.length) blocks.push({ type: 'cards', items })
        break
      }
      case 'pie': {
        const items = (Array.isArray(b.items) ? b.items : [])
          .map((x) => ({ label: clip(rec(x).label, 30), value: num(rec(x).value) }))
          .filter((x): x is { label: string; value: number } => !!x.label && x.value !== null && x.value > 0)
          .slice(0, 6)
        if (items.length >= 2) blocks.push({ type: 'pie', title: clip(b.title, 80), items })
        break
      }
      case 'bars': {
        const items = (Array.isArray(b.items) ? b.items : [])
          .map((i) => ({ label: clip((i as Record<string, unknown>)?.label, 30), value: num((i as Record<string, unknown>)?.value) }))
          .filter((i): i is { label: string; value: number } => !!i.label && i.value !== null)
          .slice(0, 8)
        if (items.length) blocks.push({ type: 'bars', title: clip(b.title, 80), items })
        break
      }
      case 'chart': {
        const series = (Array.isArray(b.series) ? b.series : [])
          .slice(0, 3)
          .map((s) => {
            const so = (s ?? {}) as Record<string, unknown>
            const points = (Array.isArray(so.points) ? so.points : [])
              .map((p) => ({ x: num((p as Record<string, unknown>)?.x), y: num((p as Record<string, unknown>)?.y) }))
              .filter((p): p is { x: number; y: number } => p.x !== null && p.y !== null)
              .slice(0, 60)
              .sort((a, c) => a.x - c.x)
            return { name: clip(so.name, 30), points }
          })
          .filter((s) => s.points.length >= 2)
        if (series.length) blocks.push({ type: 'chart', title: clip(b.title, 80), xLabel: clip(b.xLabel, 30), yLabel: clip(b.yLabel, 30), series })
        break
      }
      case 'table': {
        const headers = strs(b.headers, 5, 30)
        const rows = (Array.isArray(b.rows) ? b.rows : [])
          .slice(0, 8)
          .map((r) => strs(r, headers.length || 5, 60))
          .filter((r) => r.length)
        if (headers.length && rows.length) blocks.push({ type: 'table', headers, rows })
        break
      }
      case 'code': {
        const code = typeof b.code === 'string' ? b.code.slice(0, 1500) : ''
        if (code.trim()) blocks.push({ type: 'code', language: clip(b.language, 20) || 'text', code })
        break
      }
    }
  }
  if (!blocks.length) return null
  return { title: clip(o.title, 80), blocks }
}

// ── Tutors ───────────────────────────────────────────────────────────

/** What a tutor concluded about the member's latest message. */
export const ASSESSMENTS = ['correct', 'explained', 'partial', 'wrong'] as const
export type Assessment = (typeof ASSESSMENTS)[number]

export type TutorTurn = {
  reply: string
  canvas: Canvas | null
  assessments: { conceptId: string; result: Assessment }[]
}

export type ConceptState = { id: string; label: string; stage: number; mastery: number; status: ConceptStatus; due: boolean }

export type TutorInput = {
  roadmap: Roadmap
  concepts: ConceptState[]
  /** Oldest first. */
  history: { role: 'tutor' | 'member'; text: string }[]
  /** The member's new message, or null when the topic was just opened. */
  message: string | null
}

export type PlanInput = { subject: string; goal: string; background: string }

/** An AI tutor. Any method may return null so the caller can fall back or report it. */
export type Tutor = {
  plan: (input: PlanInput) => Promise<Roadmap | null>
  reply: (input: TutorInput) => Promise<TutorTurn | null>
}

/** Normalises a tutor turn: clipped reply, valid canvas, assessments only for known concepts. */
export function validateTurn(d: unknown, conceptIds: Set<string>): TutorTurn | null {
  if (!d || typeof d !== 'object') return null
  const o = d as Record<string, unknown>
  const reply = typeof o.reply === 'string' ? o.reply.trim().slice(0, LEARN_LIMITS.reply) : ''
  if (!reply) return null
  const seen = new Set<string>()
  const assessments = (Array.isArray(o.assessments) ? o.assessments : [])
    .map((a) => a as Record<string, unknown>)
    .filter((a) => typeof a?.conceptId === 'string' && conceptIds.has(a.conceptId) && (ASSESSMENTS as readonly unknown[]).includes(a.result))
    .filter((a) => !seen.has(a.conceptId as string) && seen.add(a.conceptId as string))
    .slice(0, LEARN_LIMITS.assessmentsPerTurn)
    .map((a) => ({ conceptId: a.conceptId as string, result: a.result as Assessment }))
  return { reply, canvas: validateCanvas(o.canvas), assessments }
}

// ── Knowledge map ────────────────────────────────────────────────────

const DAY_MS = 86_400_000

/** How far one assessment moves stored mastery (0-100). */
export const MASTERY_STEP: Record<Assessment, number> = { correct: 35, explained: 40, partial: 10, wrong: -15 }
export const MASTERED_AT = 75
export const PRACTICING_AT = 40

export type MasteryRow = { mastery: number; successes: number; lastPracticed: number }

export function applyAssessment(prev: MasteryRow | undefined, result: Assessment, now: number): MasteryRow {
  const p = prev ?? { mastery: 0, successes: 0, lastPracticed: now }
  // Start from what is still remembered, so a faded concept has to be earned back.
  const current = effectiveMastery(p, now)
  const success = result === 'correct' || result === 'explained'
  return {
    mastery: Math.max(0, Math.min(100, current + MASTERY_STEP[result])),
    successes: p.successes + (success ? 1 : 0),
    lastPracticed: now,
  }
}

/** Days for remembered mastery to halve. Grows with each success, like spaced repetition. */
export function halfLifeDays(successes: number): number {
  return Math.min(180, 4 * 2 ** Math.max(0, successes - 1))
}

export function effectiveMastery(m: MasteryRow, now: number): number {
  const days = Math.max(0, now - m.lastPracticed) / DAY_MS
  return m.mastery * 0.5 ** (days / halfLifeDays(m.successes))
}

export type ConceptStatus = 'new' | 'learning' | 'practicing' | 'mastered'

export function conceptStatus(effective: number, touched: boolean): ConceptStatus {
  if (!touched) return 'new'
  // Whole points, so a few seconds of fading do not undo what was just mastered.
  effective = Math.round(effective)
  if (effective >= MASTERED_AT) return 'mastered'
  if (effective >= PRACTICING_AT) return 'practicing'
  return 'learning'
}

/** Due for review: it was learned well once and has faded by a quarter or more. */
export function isDue(m: MasteryRow, now: number): boolean {
  return m.mastery >= PRACTICING_AT && effectiveMastery(m, now) < m.mastery * 0.75
}

export const LEVELS = ['Novice', 'Competent', 'Advanced', 'Expert'] as const
export type Level = (typeof LEVELS)[number]

/**
 * Level from the share of concepts mastered. Advanced and Expert also need projects
 * approved by other members, so the AI's judgement alone cannot make anyone an expert.
 */
export function topicLevel(masteredShare: number, projectsValidated: number, projectsTotal: number): { level: Level; earned: Level; needsProject: boolean } {
  const earned: Level = masteredShare >= 0.9 ? 'Expert' : masteredShare >= 0.6 ? 'Advanced' : masteredShare >= 0.25 ? 'Competent' : 'Novice'
  let level = earned
  if (level === 'Expert' && projectsValidated < projectsTotal) level = 'Advanced'
  if (level === 'Advanced' && projectsValidated < 1) level = 'Competent'
  return { level, earned, needsProject: level !== earned }
}
