// Built-in courses and the tutor that teaches them without an AI.
// It follows the same method as the AI tutor: try first (diagnosis), teach with the
// canvas only when needed, check with a question, then ask for an explanation in the
// member's own words. Reviews come back when a concept starts to fade.

import type { Canvas, ConceptState, Roadmap, TutorTurn } from './learn'
import { MASTERED_AT } from './learn'

type Question = { prompt: string } & ({ kind: 'number'; answer: number; tolerance: number } | { kind: 'choice'; options: string[]; answer: number })

type Lesson = {
  conceptId: string
  teach: string
  canvas: Canvas
  question: Question
  hint: string
  why: string
  explainPrompt: string
  /** Any one of these in the member's explanation shows they got the idea. */
  keywords: string[]
  modelExplanation: string
}

export type Course = { id: string; focus: string; blurb: string; roadmap: Roadmap; lessons: Lesson[] }

const round = (n: number) => Math.round(n)
const years = [0, 5, 10, 15, 20, 25, 30]
const compound = (p: number, r: number, t: number) => p * (1 + r) ** t
const annuity = (yearly: number, r: number, t: number) => (t === 0 ? 0 : yearly * (((1 + r) ** t - 1) / r))

const MONEY: Course = {
  id: 'money-that-grows',
  focus: 'Wealth',
  blurb: 'Compound interest, doubling time, saving monthly, inflation and fees. Six ideas that decide what your money becomes.',
  roadmap: {
    title: 'Money that grows',
    summary: 'From how interest works to a money plan of your own, checked with real numbers.',
    stages: [
      {
        title: 'How money grows',
        goal: 'Calculate interest, compound growth and doubling time without a calculator app doing the thinking.',
        concepts: [
          { id: 'simple-interest', label: 'Simple interest' },
          { id: 'compound-interest', label: 'Compound interest' },
          { id: 'rule-of-72', label: 'The rule of 72' },
        ],
        project:
          'Pick a real savings or investment option available to you. Write its yearly rate, calculate what 1,000 becomes after 10 and 30 years with compounding, and how long it takes to double. Share your numbers and one thing that surprised you.',
      },
      {
        title: 'Making it work for you',
        goal: 'See what monthly saving, inflation and fees really do to the result.',
        concepts: [
          { id: 'monthly-contributions', label: 'Saving every month' },
          { id: 'inflation', label: 'Inflation and real return' },
          { id: 'fees', label: 'Fees' },
        ],
        project:
          'Make a one-page money plan: how much you can put aside each month, where you would put it (with its real rate after fees and inflation), and what it becomes in 10 and 30 years. Share the plan and your numbers.',
      },
    ],
  },
  lessons: [
    {
      conceptId: 'simple-interest',
      teach:
        'Simple interest is paid only on the amount you first put in (the principal). Each year you get the same amount: principal × rate. After several years you just multiply by the number of years.',
      canvas: {
        title: 'Simple interest',
        blocks: [
          { type: 'formula', text: 'Interest = Principal × rate × years' },
          { type: 'steps', items: ['Principal: 1,000', 'Rate: 5% a year → 0.05', 'One year: 1,000 × 0.05 = 50', 'Every year adds the same 50'] },
          { type: 'bars', title: 'Interest earned on 1,000 at 5%', items: [1, 2, 3, 4, 5].map((y) => ({ label: `Year ${y}`, value: 50 * y })) },
        ],
      },
      question: { prompt: 'You put 1,000 at 5% simple interest for 3 years. How much interest do you earn in total?', kind: 'number', answer: 150, tolerance: 0.5 },
      hint: 'Interest per year is 1,000 × 0.05. Then multiply by the number of years.',
      why: '1,000 × 0.05 = 50 a year, and 50 × 3 = 150.',
      explainPrompt: 'Now in your own words: what does simple interest pay interest on?',
      keywords: ['original', 'initial', 'principal', 'start', 'first', 'deposit', 'put in', 'same amount', 'inicial', 'capital', 'depositado'],
      modelExplanation: 'Simple interest is only paid on the amount you first put in, so it adds the same amount every year.',
    },
    {
      conceptId: 'compound-interest',
      teach:
        'With compound interest, each year’s interest is added to your balance, and next year you earn interest on that bigger balance. Interest earns interest. Small at first, then the curve bends upward.',
      canvas: {
        title: 'Compound vs simple, 1,000 at 7%',
        blocks: [
          { type: 'formula', text: 'Amount = Principal × (1 + rate)^years' },
          {
            type: 'chart',
            title: 'Balance over 30 years',
            xLabel: 'Years',
            yLabel: 'Balance',
            series: [
              { name: 'Compound', points: years.map((t) => ({ x: t, y: round(compound(1000, 0.07, t)) })) },
              { name: 'Simple', points: years.map((t) => ({ x: t, y: round(1000 + 70 * t) })) },
            ],
          },
          { type: 'highlight', text: 'After 30 years: about 7,600 with compounding vs 3,100 with simple interest. Same rate, same money.' },
        ],
      },
      question: { prompt: 'You put 1,000 at 10% a year, compounded yearly, for 2 years. What is the final amount?', kind: 'number', answer: 1210, tolerance: 1 },
      hint: 'After year 1 you have 1,100. Year 2 pays 10% on 1,100, not on 1,000.',
      why: '1,000 × 1.1 = 1,100, then 1,100 × 1.1 = 1,210. The extra 10 is interest earned on interest.',
      explainPrompt: 'In your own words: why does compound interest grow faster than simple interest?',
      keywords: ['interest on interest', 'interest on the interest', 'previous interest', 'reinvest', 'added to', 'bigger balance', 'on top', 'accumul', 'juros sobre juros', 'juros dos juros'],
      modelExplanation: 'Each year’s interest is added to the balance, so the next year you earn interest on the interest too.',
    },
    {
      conceptId: 'rule-of-72',
      teach:
        'A quick way to estimate how long money takes to double: divide 72 by the yearly rate in percent. At 6%, 72 ÷ 6 = 12 years. It is an estimate, close enough for rates between about 4% and 12%.',
      canvas: {
        title: 'The rule of 72',
        blocks: [
          { type: 'formula', text: 'Years to double ≈ 72 ÷ rate (%)' },
          {
            type: 'table',
            headers: ['Rate', 'Rule of 72', 'Exact'],
            rows: [
              ['4%', '18 years', '17.7 years'],
              ['6%', '12 years', '11.9 years'],
              ['9%', '8 years', '8.0 years'],
              ['12%', '6 years', '6.1 years'],
            ],
          },
          { type: 'highlight', text: 'It also works backwards: to double in 10 years you need about 7.2% a year.' },
        ],
      },
      question: { prompt: 'At 8% a year, roughly how many years does it take to double your money?', kind: 'number', answer: 9, tolerance: 0.5 },
      hint: 'Divide 72 by the rate.',
      why: '72 ÷ 8 = 9 years.',
      explainPrompt: 'How would you explain the rule of 72 to a friend in one sentence?',
      keywords: ['72', 'divide', 'double', 'dividir', 'dobrar', 'duplicar'],
      modelExplanation: 'Divide 72 by the yearly rate in percent and you get roughly how many years it takes to double.',
    },
    {
      conceptId: 'monthly-contributions',
      teach:
        'Saving a little every month is how most people build wealth. Each deposit starts compounding from the day it goes in, so the money you put in early has the most time to grow. Starting early can beat saving more later.',
      canvas: {
        title: '100 a month at 7%',
        blocks: [
          {
            type: 'chart',
            title: 'What you put in vs what it becomes',
            xLabel: 'Years',
            yLabel: 'Amount',
            series: [
              { name: 'Value', points: years.map((t) => ({ x: t, y: round(annuity(1200, 0.07, t)) })) },
              { name: 'Put in', points: years.map((t) => ({ x: t, y: 1200 * t })) },
            ],
          },
          { type: 'highlight', text: 'After 30 years you put in 36,000 and have about 113,000. The difference is growth.' },
        ],
      },
      question: {
        prompt: 'Two friends, 7% a year. Ana saves 100 a month from age 25 to 35, then stops. Ben saves 100 a month from 35 to 65. Who has more at 65? Answer A (Ana) or B (Ben).',
        kind: 'choice',
        options: ['Ana', 'Ben'],
        answer: 0,
      },
      hint: 'Ana puts in less money, but each of her deposits has 30 or more years to compound.',
      why: 'Ana ends with about 126,000 from 12,000 put in. Ben ends with about 113,000 from 36,000 put in. Time beats amount.',
      explainPrompt: 'In your own words: why can starting earlier beat saving more later?',
      keywords: ['time', 'early', 'earlier', 'longer', 'years to grow', 'more years', 'start', 'tempo', 'cedo', 'mais anos'],
      modelExplanation: 'Money put in early has more years to compound, so it can end up larger than more money put in later.',
    },
    {
      conceptId: 'inflation',
      teach:
        'Inflation is prices going up. If prices rise 6% a year, the same money buys 6% less. Your real return is roughly your rate minus inflation. If it is negative, your savings lose buying power even while the number grows.',
      canvas: {
        title: 'Real return',
        blocks: [
          { type: 'formula', text: 'Real return ≈ rate − inflation' },
          { type: 'bars', title: 'Savings at 4% with 6% inflation', items: [{ label: 'Rate', value: 4 }, { label: 'Inflation', value: 6 }, { label: 'Real', value: -2 }] },
          { type: 'highlight', text: 'Always compare a rate with inflation where you live before calling it a good deal.' },
        ],
      },
      question: { prompt: 'Your savings earn 4% a year and inflation is 6%. Roughly what is your real return, in percent?', kind: 'number', answer: -2, tolerance: 0.5 },
      hint: 'Subtract inflation from the rate. The answer can be negative.',
      why: '4 − 6 = −2%. The balance grows, but it buys about 2% less each year.',
      explainPrompt: 'In your own words: what does a negative real return mean for your savings?',
      keywords: ['buy', 'purchasing', 'prices', 'less', 'value', 'lose', 'comprar', 'poder de compra', 'menos', 'perde'],
      modelExplanation: 'The number in the account grows, but prices grow faster, so the money buys less each year.',
    },
    {
      conceptId: 'fees',
      teach:
        'Fees are taken every year from your balance, so they compound against you. A 2% yearly fee does not cost 2% of your result: over decades it can take almost half.',
      canvas: {
        title: '10,000 for 30 years',
        blocks: [
          {
            type: 'chart',
            title: 'Same investment, with and without a 2% fee',
            xLabel: 'Years',
            yLabel: 'Balance',
            series: [
              { name: '7%, no fee', points: years.map((t) => ({ x: t, y: round(compound(10000, 0.07, t)) })) },
              { name: '5% after fee', points: years.map((t) => ({ x: t, y: round(compound(10000, 0.05, t)) })) },
            ],
          },
          { type: 'highlight', text: 'About 76,000 vs 43,000. The fee took 33,000.' },
        ],
      },
      question: { prompt: 'A fund returns 7% a year before a 2% yearly fee. Roughly what yearly rate do you actually get, in percent?', kind: 'number', answer: 5, tolerance: 0.5 },
      hint: 'Take the fee off the return.',
      why: '7 − 2 = 5% a year, and that gap compounds for as long as you stay invested.',
      explainPrompt: 'In your own words: why does a small yearly fee matter so much over 30 years?',
      keywords: ['compound', 'every year', 'each year', 'adds up', 'grows', 'eat', 'lose', 'cost', 'todos os anos', 'acumula', 'composto'],
      modelExplanation: 'The fee is taken every year, so it compounds against you and the gap keeps growing.',
    },
  ],
}

export const COURSES: Course[] = [MONEY]

export const findCourse = (id: string | null | undefined) => COURSES.find((c) => c.id === id)

// ── The built-in tutor ───────────────────────────────────────────────

export type BuiltinState = {
  conceptId: string | null
  /** probe: try before teaching. ask: after teaching. explain: own words. review: a faded concept. done: all mastered. */
  phase: 'probe' | 'ask' | 'explain' | 'review' | 'done'
  tries: number
  announcedProjects: number[]
}

export const initialBuiltinState = (): BuiltinState => ({ conceptId: null, phase: 'probe', tries: 0, announcedProjects: [] })

const HELP = /^\s*(hint|help|explain|show me|teach me|\?|i don'?t know|idk|no idea|não sei|nao sei|ajuda|explica|não percebi|nao percebi)\s*[.!?]*\s*$/i
const SKIP = /^\s*(skip|pass|answer|show answer|salta|resposta)\s*[.!?]*\s*$/i

/** First number in free text: "1,210", "1 210", "−2%", "about 9 years". */
export function parseNumber(text: string): number | null {
  const m = text.replace(/[−–]/g, '-').match(/-?\d[\d ,.]*/)
  if (!m) return null
  let s = m[0].trim().replace(/ /g, '')
  // "1,210" or "1.210" as thousands; "4,5" as a decimal comma.
  if (/^-?\d{1,3}([,.]\d{3})+$/.test(s)) s = s.replace(/[,.]/g, '')
  else s = s.replace(',', '.')
  const n = Number.parseFloat(s)
  return Number.isFinite(n) ? n : null
}

function grade(q: Question, text: string): boolean | null {
  if (q.kind === 'number') {
    const n = parseNumber(text)
    return n === null ? null : Math.abs(n - q.answer) <= q.tolerance
  }
  const t = text.trim().toLowerCase()
  const letter = t.match(/^\(?([ab])\)?(\b|$)/)
  if (letter) return letter[1].charCodeAt(0) - 97 === q.answer
  const hit = q.options.findIndex((o) => t.includes(o.toLowerCase()))
  return hit === -1 ? null : hit === q.answer
}

const ask = (l: Lesson) => l.question.prompt

/** Next concept to work on: a faded one first, then the first one not yet mastered. */
function pickNext(course: Course, concepts: ConceptState[], due: Set<string>, exclude: string | null) {
  const review = concepts.find((c) => due.has(c.id) && c.id !== exclude)
  if (review) return { id: review.id, phase: 'review' as const }
  const next = concepts.find((c) => c.mastery < MASTERED_AT && c.id !== exclude)
  if (next) return { id: next.id, phase: (next.status === 'new' ? 'probe' : 'ask') as BuiltinState['phase'] }
  return null
}

export function builtinTurn(
  course: Course,
  state: BuiltinState,
  concepts: ConceptState[],
  due: Set<string>,
  message: string | null
): { turn: TutorTurn; state: BuiltinState } {
  const lesson = (id: string | null) => course.lessons.find((l) => l.conceptId === id)
  const label = (id: string) => concepts.find((c) => c.id === id)?.label ?? id
  const s: BuiltinState = { ...state, announcedProjects: [...state.announcedProjects] }
  const out: string[] = []
  let canvas: Canvas | null = null
  const assessments: TutorTurn['assessments'] = []

  /** Moves to the next concept and appends its opening line. */
  const advance = (afterMastered: string | null) => {
    // Mastery after this turn's assessments, so the concept just finished is not picked again.
    const updated = concepts.map((c) => (c.id === afterMastered ? { ...c, mastery: Math.max(c.mastery, MASTERED_AT) } : c))
    const stageOf = (id: string) => concepts.find((c) => c.id === id)?.stage ?? 0
    if (afterMastered) {
      const st = stageOf(afterMastered)
      const stageDone = updated.filter((c) => c.stage === st).every((c) => c.mastery >= MASTERED_AT)
      if (stageDone && !s.announcedProjects.includes(st)) {
        s.announcedProjects.push(st)
        out.push(
          `You have covered “${course.roadmap.stages[st].title}”. Its project is in your map: do it for real and submit it. When two members approve it, this stage counts as verified.`
        )
      }
    }
    const next = pickNext(course, updated, due, afterMastered)
    if (!next) {
      s.conceptId = null
      s.phase = 'done'
      s.tries = 0
      out.push('That is every concept in this course. Finish the projects, and come back when I flag a review: that is what keeps it in your head.')
      return
    }
    s.conceptId = next.id
    s.phase = next.phase
    s.tries = 0
    const l = lesson(next.id)!
    if (next.phase === 'review') out.push(`Quick review of ${label(next.id)}, before it fades: ${ask(l)}`)
    else if (next.phase === 'probe') out.push(`Next: ${label(next.id)}. Try this before I explain anything: ${ask(l)}`)
    else {
      out.push(`Back to ${label(next.id)}. ${l.teach}`)
      canvas = l.canvas
      out.push(ask(l))
    }
  }

  if (message === null || !s.conceptId || s.phase === 'done') {
    if (message === null) {
      out.push(
        `Welcome to ${course.roadmap.title}. I teach one idea at a time, and I start by letting you try, so I know what you already know. Type “hint” when you are stuck.`
      )
    } else if (s.phase === 'done') {
      // Something may have faded since; otherwise there is nothing new.
      if (!pickNext(course, concepts, due, null)) {
        out.push('You have mastered everything in this course for now. Submit the projects in your map, and come back when a review is due.')
        return { turn: { reply: out.join('\n\n'), canvas: null, assessments }, state: s }
      }
    }
    advance(null)
    return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
  }

  const l = lesson(s.conceptId)!
  const text = message.trim()

  if (s.phase === 'explain') {
    const t = text.toLowerCase()
    const got = l.keywords.some((k) => t.includes(k.toLowerCase())) && text.length >= 12
    if (got) {
      assessments.push({ conceptId: l.conceptId, result: 'explained' })
      out.push(`That is it. ${l.modelExplanation}`)
      advance(l.conceptId)
    } else if (s.tries === 0 && !SKIP.test(text)) {
      s.tries = 1
      out.push(`Close, but say it so a friend would get it. ${l.hint}`)
    } else {
      assessments.push({ conceptId: l.conceptId, result: 'partial' })
      out.push(`Here is one way to say it: ${l.modelExplanation} We will come back to it.`)
      advance(null)
    }
    return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
  }

  // probe, ask or review: a question is open.
  if (HELP.test(text)) {
    out.push(l.teach)
    canvas = l.canvas
    out.push(`Now try: ${ask(l)}`)
    s.phase = 'ask'
    return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
  }
  if (SKIP.test(text)) {
    out.push(`The answer: ${l.why}`)
    canvas = l.canvas
    s.phase = 'explain'
    s.tries = 0
    out.push(l.explainPrompt)
    return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
  }

  const ok = grade(l.question, text)
  if (ok === null) {
    out.push(
      l.question.kind === 'number'
        ? 'I need a number for this one. Type “hint” if you are stuck, or “skip” to see the answer.'
        : 'Answer A or B. Type “hint” if you are stuck.'
    )
    return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
  }

  if (ok) {
    assessments.push({ conceptId: l.conceptId, result: 'correct' })
    if (s.phase === 'review') {
      out.push(`Still there. ${l.why}`)
      advance(l.conceptId)
    } else {
      out.push(s.phase === 'probe' ? `Right, and without my help. ${l.why}` : `Right. ${l.why}`)
      s.phase = 'explain'
      s.tries = 0
      out.push(l.explainPrompt)
    }
    return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
  }

  // Wrong.
  if (s.phase === 'probe') {
    // A diagnosis, not a test: no penalty. Teach, then ask again.
    out.push('Not quite, and that is fine: that is why we start by trying. Here is how it works.')
    out.push(l.teach)
    canvas = l.canvas
    out.push(`Now try again: ${ask(l)}`)
    s.phase = 'ask'
    s.tries = 0
  } else if (s.tries === 0) {
    assessments.push({ conceptId: l.conceptId, result: 'wrong' })
    out.push(`Not yet. ${l.hint}`)
    s.tries = 1
    if (s.phase === 'review') s.phase = 'ask'
  } else {
    out.push(`Here is the working: ${l.why}`)
    canvas = l.canvas
    s.phase = 'explain'
    s.tries = 0
    out.push(l.explainPrompt)
  }
  return { turn: { reply: out.join('\n\n'), canvas, assessments }, state: s }
}
