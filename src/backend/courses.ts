// Built-in courses and the tutor that teaches them without an AI.
// It follows the same method as the AI tutor: teach one idea with the canvas, check it
// with a question, ask for an explanation in the member's own words, and close each
// stage with a short test. Reviews come back when a concept starts to fade.

import type { Canvas, ConceptState, Roadmap, TutorTurn } from './learn'
import { MASTERED_AT } from './learn'
import { YOUTUBE } from './course-youtube'

export type Question = { prompt: string } & ({ kind: 'number'; answer: number; tolerance: number } | { kind: 'choice'; options: string[]; answer: number })

export type Lesson = {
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
  /** A different question on the same idea, asked in the stage test (no hints). */
  test: Question & { why: string }
}

/** keywords: words in what a member types that mean they want this course (used without the AI tutor). */
export type Course = { id: string; focus: string; blurb: string; keywords: string[]; roadmap: Roadmap; lessons: Lesson[] }

const round = (n: number) => Math.round(n)
const years = [0, 5, 10, 15, 20, 25, 30]
const compound = (p: number, r: number, t: number) => p * (1 + r) ** t
const annuity = (yearly: number, r: number, t: number) => (t === 0 ? 0 : yearly * (((1 + r) ** t - 1) / r))

const MONEY: Course = {
  id: 'money-that-grows',
  focus: 'Money',
  keywords: ['money', 'financ', 'interest', 'invest', 'saving', 'compound', 'inflation', 'dinheiro', 'juros', 'poupa', 'inflação', 'investi'],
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
          { type: 'flow', nodes: ['You put in 1,000', '5% a year', '+50 every year'], icons: ['wallet', 'percent', 'coins'] },
          { type: 'bars', title: 'Interest earned on 1,000 at 5%', items: [1, 2, 3, 4, 5].map((y) => ({ label: `Year ${y}`, value: 50 * y })) },
        ],
      },
      question: { prompt: 'You put 1,000 at 5% simple interest for 3 years. How much interest do you earn in total?', kind: 'number', answer: 150, tolerance: 0.5 },
      hint: 'Interest per year is 1,000 × 0.05. Then multiply by the number of years.',
      why: '1,000 × 0.05 = 50 a year, and 50 × 3 = 150.',
      explainPrompt: 'Now in your own words: what does simple interest pay interest on?',
      keywords: ['original', 'initial', 'principal', 'start', 'first', 'deposit', 'put in', 'same amount', 'inicial', 'capital', 'depositado'],
      modelExplanation: 'Simple interest is only paid on the amount you first put in, so it adds the same amount every year.',
      test: { prompt: 'You put 2,000 at 4% simple interest for 5 years. How much interest do you earn in total?', kind: 'number', answer: 400, tolerance: 0.5, why: '2,000 × 0.04 = 80 a year, and 80 × 5 = 400.' },
    },
    {
      conceptId: 'compound-interest',
      teach:
        'With compound interest, each year’s interest is added to your balance, and next year you earn interest on that bigger balance. Interest earns interest. Small at first, then the curve bends upward.',
      canvas: {
        title: 'Compound vs simple, 1,000 at 7%',
        blocks: [
          { type: 'cycle', title: 'Interest earns interest', nodes: [{ label: 'Balance', icon: 'wallet' }, { label: 'Earns interest', icon: 'percent' }, { label: 'Interest is added', icon: 'coins' }, { label: 'Bigger balance', icon: 'up' }] },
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
      test: { prompt: 'You put 2,000 at 5% a year, compounded yearly, for 2 years. What is the final amount?', kind: 'number', answer: 2205, tolerance: 1, why: '2,000 × 1.05 = 2,100, then 2,100 × 1.05 = 2,205.' },
    },
    {
      conceptId: 'rule-of-72',
      teach:
        'A quick way to estimate how long money takes to double: divide 72 by the yearly rate in percent. At 6%, 72 ÷ 6 = 12 years. It is an estimate, close enough for rates between about 4% and 12%.',
      canvas: {
        title: 'The rule of 72',
        blocks: [
          { type: 'flow', nodes: ['1,000', '2,000', '4,000', '8,000'], icons: ['coins', 'coins', 'wallet', 'bank'] },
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
      test: { prompt: 'At 6% a year, roughly how many years does it take to double your money?', kind: 'number', answer: 12, tolerance: 0.5, why: '72 ÷ 6 = 12 years.' },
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
          { type: 'pie', title: 'After 30 years: about 113,000', items: [{ label: 'What you put in', value: 36000 }, { label: 'Growth', value: 77000 }] },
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
      test: { prompt: 'Both at 6% a year, both putting in 48,000 in total. A: 200 a month for 20 years. B: 400 a month for only the last 10 of those years. Who has more at the end? Answer A or B.', kind: 'choice', options: ['A', 'B'], answer: 0, why: 'A ends with about 88,000, B with about 63,000. A’s early deposits had more years to compound.' },
    },
    {
      conceptId: 'inflation',
      teach:
        'Inflation is prices going up. If prices rise 6% a year, the same money buys 6% less. Your real return is roughly your rate minus inflation. If it is negative, your savings lose buying power even while the number grows.',
      canvas: {
        title: 'Real return',
        blocks: [
          {
            type: 'compare',
            left: { title: 'Your account', icon: 'up', tone: 'good', points: ['1,000 becomes 1,040', 'The number grows 4%'] },
            right: { title: 'Prices', icon: 'cart', tone: 'bad', points: ['A 1,000 basket costs 1,060', 'Prices grow 6%'] },
          },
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
      test: { prompt: 'Your investment earns 8% a year and inflation is 3%. Roughly what is your real return, in percent?', kind: 'number', answer: 5, tolerance: 0.5, why: '8 − 3 = about 5% a year of real growth.' },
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
      test: { prompt: 'A fund returns 9% a year before a 1.5% yearly fee. What yearly rate do you actually get, in percent?', kind: 'number', answer: 7.5, tolerance: 0.3, why: '9 − 1.5 = 7.5% a year.' },
    },
  ],
}

export const COURSES: Course[] = [MONEY, YOUTUBE]

export const findCourse = (id: string | null | undefined) => COURSES.find((c) => c.id === id)

/** The built-in course a member's own words ask for, if any ("I want to learn YouTube automation"). */
export function matchCourse(text: string): Course | undefined {
  const t = text.toLowerCase()
  return COURSES.map((c) => ({ c, hits: c.keywords.filter((k) => t.includes(k)).length }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)[0]?.c
}

// ── The built-in tutor ───────────────────────────────────────────────

export type StageTest = { score: number; total: number }

/** A stage test passes with two thirds or more right. */
export const testPassed = (t: StageTest | undefined | null) => !!t && t.score * 3 >= t.total * 2

export type BuiltinState = {
  conceptId: string | null
  /** ask: the check after teaching. explain: own words. review: a faded concept. test: the stage test. done: all mastered. */
  phase: 'ask' | 'explain' | 'review' | 'test' | 'done'
  tries: number
  /** The stage test in progress: concepts still to ask and the score so far. */
  test: { stage: number; queue: string[]; score: number; total: number; missed: string[] } | null
  /** Latest result of each stage's test, by stage index. */
  tests: Record<number, StageTest>
}

export const initialBuiltinState = (): BuiltinState => ({ conceptId: null, phase: 'ask', tries: 0, test: null, tests: {} })

/** Reads a stored state, including ones saved by older versions (which started with a "probe" phase). */
export function readBuiltinState(json: string | null): BuiltinState {
  const raw = { ...initialBuiltinState(), ...(JSON.parse(json || '{}') as Partial<BuiltinState> & { phase?: string }) }
  if (!['ask', 'explain', 'review', 'test', 'done'].includes(raw.phase)) raw.phase = 'ask'
  if (raw.phase === 'test' && !raw.test) raw.phase = 'ask'
  return raw as BuiltinState
}

const HELP = /^\s*(hint|help|explain|explain again|show me|teach me|\?|i don'?t know|idk|no idea|não sei|nao sei|ajuda|dica|explica|não percebi|nao percebi)\s*[.!?]*\s*$/i
const SKIP = /^\s*(skip|pass|answer|show answer|salta|resposta|mostra a resposta)\s*[.!?]*\s*$/i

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
  const t = text.trim()
  // "b", "B.", "(a)" on their own; then a capital A or B inside a sentence ("I think B"); then the option's words.
  const letter = t.match(/^\(?([abAB])\)?[\s.!)]*$/) ?? t.match(/\b([AB])\b/)
  if (letter) return letter[1].toLowerCase().charCodeAt(0) - 97 === q.answer
  const hit = q.options.findIndex((o) => o.length > 1 && t.toLowerCase().includes(o.toLowerCase()))
  return hit === -1 ? null : hit === q.answer
}

const needAnswer = (q: Question) => (q.kind === 'number' ? 'I need a number for this one.' : 'Answer A or B.')

/** Next concept to work on: a faded one first, then the first one not yet mastered. */
function pickNext(concepts: ConceptState[], due: Set<string>, exclude: string | null) {
  const review = concepts.find((c) => due.has(c.id) && c.id !== exclude)
  if (review) return { id: review.id, phase: 'review' as const, fresh: false }
  const next = concepts.find((c) => c.mastery < MASTERED_AT && c.id !== exclude)
  if (next) return { id: next.id, phase: 'ask' as const, fresh: next.status === 'new' }
  return null
}

/**
 * One turn of the built-in tutor. The method: teach one idea (with the canvas), check it with a
 * question, have the member explain it back, and close each stage with a short test without hints.
 */
export function builtinTurn(
  course: Course,
  state: BuiltinState,
  concepts: ConceptState[],
  due: Set<string>,
  message: string | null
): { turn: TutorTurn; state: BuiltinState } {
  const lesson = (id: string | null) => course.lessons.find((l) => l.conceptId === id)
  const label = (id: string) => concepts.find((c) => c.id === id)?.label ?? id
  const stageOf = (id: string) => concepts.find((c) => c.id === id)?.stage ?? 0
  const s: BuiltinState = { ...state, tests: { ...state.tests }, test: state.test ? { ...state.test, queue: [...state.test.queue], missed: [...state.test.missed] } : null }
  const out: string[] = []
  let canvas: Canvas | null = null
  const assessments: TutorTurn['assessments'] = []
  const reply = () => ({ turn: { reply: out.join('\n\n'), canvas, assessments }, state: s })

  const teach = (l: Lesson, lead: string) => {
    out.push(`${lead}\n\n${l.teach}`)
    canvas = l.canvas
    out.push(`Check: ${l.question.prompt}`)
  }

  const askTest = () => {
    const t = s.test!
    s.conceptId = t.queue[0]
    out.push(`Question ${t.total - t.queue.length + 1} of ${t.total}: ${lesson(t.queue[0])!.test.prompt}`)
  }

  /** Moves on: the stage test if a stage was just completed, else the next concept. */
  const advance = (finished: string | null) => {
    // Mastery after this turn, so the concept just finished is not picked again.
    const updated = concepts.map((c) => (c.id === finished ? { ...c, mastery: Math.max(c.mastery, MASTERED_AT) } : c))
    s.tries = 0
    if (finished) {
      const st = stageOf(finished)
      const ids = updated.filter((c) => c.stage === st).map((c) => c.id)
      const stageDone = updated.filter((c) => c.stage === st).every((c) => c.mastery >= MASTERED_AT)
      if (stageDone && !testPassed(s.tests[st])) {
        s.test = { stage: st, queue: ids, score: 0, total: ids.length, missed: [] }
        s.phase = 'test'
        out.push(`That covers “${course.roadmap.stages[st].title}”. Now a short test to check it really stuck: ${ids.length} questions, new numbers, no hints.`)
        askTest()
        return
      }
    }
    const next = pickNext(updated, due, finished)
    if (!next) {
      s.conceptId = null
      s.phase = 'done'
      out.push('That is every idea in this course. Do the projects in your map, and come back when I flag a review: that is what keeps it in your head.')
      return
    }
    s.conceptId = next.id
    s.phase = next.phase
    const l = lesson(next.id)!
    if (next.phase === 'review') out.push(`Quick review of ${label(next.id)}, before it fades: ${l.question.prompt}`)
    else teach(l, next.fresh ? `Next: ${label(next.id)}.` : `Back to ${label(next.id)}.`)
  }

  if (message === null || !s.conceptId || s.phase === 'done') {
    if (message === null) {
      out.push(
        `Welcome to ${course.roadmap.title}. This is how it works: I explain one idea at a time, with a picture when it helps. Then I ask you a question to check it, and you explain it back in your own words. Each stage ends with a short test. Type “hint” when you are stuck.`
      )
    } else if (!pickNext(concepts, due, null)) {
      out.push('You have mastered everything in this course for now. Do the projects in your map, and come back when a review is due.')
      return reply()
    }
    advance(null)
    return reply()
  }

  const l = lesson(s.conceptId)!
  const text = message.trim()

  if (s.phase === 'test' && s.test) {
    const q = l.test
    if (HELP.test(text)) {
      out.push('This is the test, so no hints this time. Give your best answer, or type “skip”.')
      return reply()
    }
    const ok = SKIP.test(text) ? false : grade(q, text)
    if (ok === null) {
      out.push(`${needAnswer(q)} Or type “skip”.`)
      return reply()
    }
    const t = s.test
    if (ok) {
      t.score++
      assessments.push({ conceptId: l.conceptId, result: 'correct' })
      out.push(`Right. ${q.why}`)
    } else {
      t.missed.push(l.conceptId)
      assessments.push({ conceptId: l.conceptId, result: 'wrong' })
      out.push(`Not this one. ${q.why}`)
    }
    t.queue.shift()
    if (t.queue.length) {
      askTest()
      return reply()
    }
    s.tests[t.stage] = { score: t.score, total: t.total }
    s.test = null
    if (testPassed(s.tests[t.stage])) {
      out.push(
        `Stage test: ${t.score} of ${t.total}. Passed. The project for “${course.roadmap.stages[t.stage].title}” is open in your map: do it for real and submit it. When two members approve it, this stage counts as verified.` +
          (t.missed.length ? ` First, one more go at what you missed.` : '')
      )
    } else {
      out.push(
        `Stage test: ${t.score} of ${t.total}. You need ${Math.ceil((t.total * 2) / 3)} to pass. We go back over ${t.missed.map(label).join(' and ')}, then you take the test again.`
      )
    }
    advance(null)
    return reply()
  }

  if (s.phase === 'explain') {
    const low = text.toLowerCase()
    const got = l.keywords.some((k) => low.includes(k.toLowerCase())) && text.length >= 12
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
    return reply()
  }

  // ask or review: a check question is open.
  if (HELP.test(text)) {
    out.push(`Let me put it another way. ${l.hint}`)
    out.push(l.teach)
    canvas = l.canvas
    out.push(`Now try: ${l.question.prompt}`)
    s.phase = 'ask'
    return reply()
  }
  if (SKIP.test(text)) {
    out.push(`The answer: ${l.why}`)
    canvas = l.canvas
    s.phase = 'explain'
    s.tries = 0
    out.push(l.explainPrompt)
    return reply()
  }

  const ok = grade(l.question, text)
  if (ok === null) {
    out.push(`${needAnswer(l.question)} Type “hint” if you are stuck, or “skip” to see the answer.`)
    return reply()
  }

  if (ok) {
    assessments.push({ conceptId: l.conceptId, result: 'correct' })
    if (s.phase === 'review') {
      out.push(`Still there. ${l.why}`)
      advance(l.conceptId)
    } else {
      out.push(`Right. ${l.why}`)
      s.phase = 'explain'
      s.tries = 0
      out.push(l.explainPrompt)
    }
    return reply()
  }

  // Wrong.
  if (s.tries === 0) {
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
  return reply()
}
