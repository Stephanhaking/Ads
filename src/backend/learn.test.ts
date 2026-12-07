// Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle, type Ctx, type ApiOk, type Snapshot } from './api'
import { nodeDb } from './node'
import { pbkdf2Hasher } from './crypto'
import * as L from './learn'
import { parseNumber } from './courses'

const DAY = 86_400_000
const T0 = Date.parse('2026-12-01T12:00:00Z')

function setup(tutor?: L.Tutor) {
  let now = T0
  const ctx: Ctx = { db: nodeDb(':memory:'), hasher: pbkdf2Hasher(1000), now: () => now, demoTools: false, secureCookies: false, tutor }
  const cookies = new Map<string, string>()
  async function call(who: string, method: string, path: string, body?: unknown) {
    const res = await handle(ctx, { method, path, body, cookie: cookies.get(who) ?? null, tzOffset: 0, origin: null, host: null })
    if (res.setCookie) cookies.set(who, res.setCookie.split(';')[0])
    return res
  }
  async function signup(who: string) {
    const res = await call(who, 'POST', 'auth/signup', { email: `${who}@example.com`, password: 'correct horse', name: who, focus: 'Money' })
    assert.equal(res.status, 201)
  }
  async function ok(who: string, method: string, path: string, body?: unknown) {
    const res = await call(who, method, path, body)
    assert.equal(res.status, 200, `${method} ${path}: ${JSON.stringify(res.body)}`)
    return res.body as ApiOk
  }
  const state = async (who: string): Promise<Snapshot> => (await ok(who, 'GET', 'state')).snapshot
  return { ctx, call, signup, ok, state, advance: (ms: number) => (now += ms) }
}

const COURSE = 'money-that-grows'
const lastTutor = (s: Snapshot) => s.learn.topics[0].messages.filter((m) => m.role === 'tutor').at(-1)!

test('learn rules: mastery steps, fading, reviews and levels', () => {
  const t = T0
  let m = L.applyAssessment(undefined, 'correct', t)
  assert.equal(m.mastery, 35)
  m = L.applyAssessment(m, 'explained', t)
  assert.equal(m.mastery, 75)
  assert.equal(L.conceptStatus(L.effectiveMastery(m, t), true), 'mastered')
  assert.equal(L.conceptStatus(L.effectiveMastery(m, t + 60_000), true), 'mastered')
  // Two successes: half-life 8 days. After 8 days, half is left and a review is due.
  assert.equal(L.halfLifeDays(m.successes), 8)
  assert.equal(Math.round(L.effectiveMastery(m, t + 8 * DAY)), 38)
  assert.equal(L.isDue(m, t + 8 * DAY), true)
  assert.equal(L.isDue(m, t + DAY), false)
  // Relearning starts from what is left, not from the old peak.
  assert.equal(Math.round(L.applyAssessment(m, 'correct', t + 8 * DAY).mastery), 73)
  assert.equal(L.applyAssessment(undefined, 'wrong', t).mastery, 0)
  // Advanced and Expert need projects approved by members.
  assert.deepEqual(L.topicLevel(1, 0, 2), { level: 'Competent', earned: 'Expert', needsProject: true })
  assert.equal(L.topicLevel(1, 1, 2).level, 'Advanced')
  assert.equal(L.topicLevel(1, 2, 2).level, 'Expert')
  assert.equal(L.topicLevel(0.1, 0, 2).level, 'Novice')
})

test('learn validation: canvas, roadmap, tutor turns, numbers', () => {
  const canvas = L.validateCanvas({
    title: 'x',
    blocks: [
      { type: 'chart', title: 't', xLabel: 'x', yLabel: 'y', series: [{ name: 'a', points: [{ x: 2, y: 1 }, { x: 1, y: 'no' }, { x: 0, y: 3 }] }] },
      { type: 'script', src: 'evil.js' },
      { type: 'flow', nodes: ['only one'] },
      { type: 'formula', text: 'E = mc²' },
    ],
  })
  assert.deepEqual(
    canvas?.blocks.map((b) => b.type),
    ['chart', 'formula']
  )
  const chart = canvas!.blocks[0] as Extract<L.CanvasBlock, { type: 'chart' }>
  assert.deepEqual(chart.series[0].points, [{ x: 0, y: 3 }, { x: 2, y: 1 }])
  assert.equal(L.validateCanvas({ blocks: [{ type: 'nope' }] }), null)

  // Figures: unknown pictures become blank, impossible values are dropped.
  const figs = L.validateCanvas({
    title: 'f',
    blocks: [
      { type: 'funnel', title: 'f', stages: [{ label: 'Seen', value: 100, icon: 'eye' }, { label: 'Clicked', value: 5, icon: '<svg onload=x>' }] },
      { type: 'pictogram', title: 'p', icon: 'user', part: 12, whole: 10, caption: '' },
      { type: 'compare', left: { title: 'A', icon: 'like', tone: 'great', points: ['x'] }, right: { title: 'B', icon: 'dislike', tone: 'bad', points: [] } },
      { type: 'gauge', label: 'g', value: 140, max: 100, caption: '' },
      { type: 'cycle', title: 'c', nodes: [{ label: 'a' }, { label: 'b' }] },
      { type: 'pie', title: 'p', items: [{ label: 'a', value: 1 }, { label: 'b', value: 3 }] },
      { type: 'flow', nodes: ['a', 'b'], icons: ['play', 'nope'] },
    ],
  })
  assert.deepEqual(
    figs?.blocks.map((b) => b.type),
    ['funnel', 'compare', 'gauge', 'pie', 'flow']
  )
  const [funnel, compare, gauge, , flow] = figs!.blocks as [
    Extract<L.CanvasBlock, { type: 'funnel' }>,
    Extract<L.CanvasBlock, { type: 'compare' }>,
    Extract<L.CanvasBlock, { type: 'gauge' }>,
    unknown,
    Extract<L.CanvasBlock, { type: 'flow' }>,
  ]
  assert.deepEqual(funnel.stages.map((s) => s.icon), ['eye', ''])
  assert.equal(compare.left.tone, 'neutral')
  assert.equal(gauge.value, 100)
  assert.deepEqual(flow.icons, ['play', ''])

  const r = L.validateRoadmap({
    title: 'Python',
    stages: [
      { title: 'Basics', concepts: [{ id: 'x', label: 'Variables' }, { id: 'x', label: 'Functions' }], project: 'Build a CLI' },
      { title: 'Too thin', concepts: [{ id: 'y', label: 'One' }] },
      { title: 'Web', concepts: ['Requests', 'APIs'], project: 'Call an API' },
    ],
  })
  assert.deepEqual(
    r?.stages.map((s) => s.concepts.map((c) => c.id)),
    [['x', 'functions'], ['requests', 'apis']]
  )
  assert.equal(L.validateRoadmap({ title: 'x', stages: [] }), null)

  const turn = L.validateTurn(
    {
      reply: 'Good.',
      canvas: null,
      assessments: [
        { conceptId: 'x', result: 'correct' },
        { conceptId: 'x', result: 'explained' },
        { conceptId: 'ghost', result: 'correct' },
        { conceptId: 'functions', result: 'genius' },
      ],
    },
    new Set(['x', 'functions'])
  )
  assert.deepEqual(turn?.assessments, [{ conceptId: 'x', result: 'correct' }])

  assert.equal(parseNumber('about 1,210 in total'), 1210)
  assert.equal(parseNumber('−2%'), -2)
  assert.equal(parseNumber('4,5'), 4.5)
  assert.equal(parseNumber('no idea'), null)
})

test('built-in course: program first, then teach, check, explain, stage tests, review, projects', async () => {
  const s = setup()
  await s.signup('ana')
  // The member describes what they want; without the AI it has to match a built-in course.
  assert.equal((await s.call('ana', 'POST', 'learn/topics', { subject: 'Ancient Greek poetry' })).status, 503)
  let st = (await s.ok('ana', 'POST', 'learn/topics', { subject: 'I want to understand money and investing' })).snapshot
  assert.equal(st.learn.tutorMode, 'builtin')
  assert.equal(st.learn.topics.length, 1)
  assert.equal(st.learn.topics[0].courseId, COURSE)
  // The program comes first: nothing is taught until the member starts.
  assert.equal(st.learn.topics[0].messages.length, 0)
  assert.equal((await s.call('ana', 'POST', 'learn/topics', { subject: 'money' })).status, 409)
  const id = st.learn.topics[0].id
  st = (await s.ok('ana', 'POST', `learn/topics/${id}/begin`)).snapshot
  assert.equal((await s.call('ana', 'POST', `learn/topics/${id}/begin`)).status, 409)
  // Taught before it is checked: the lesson and its canvas, then the question.
  assert.ok(lastTutor(st).canvas)
  assert.match(lastTutor(st).text, /principal[\s\S]*Check:/)
  const say = async (text: string) => {
    // A real member takes a while to answer, and mastery fades a little in between.
    s.advance(90_000)
    st = (await s.ok('ana', 'POST', `learn/topics/${id}/messages`, { text })).snapshot
  }

  await say('200')
  assert.match(lastTutor(st).text, /Not yet/)
  await say('150')
  await say('Interest is only paid on the original amount you put in.')
  assert.equal(st.learn.topics[0].stages[0].concepts[0].status, 'mastered')
  for (const [answer, explanation] of [
    ['1210', 'You get interest on interest every year.'],
    ['9', 'Divide 72 by the rate to see when it doubles.'],
  ]) {
    await say(answer)
    await say(explanation)
  }

  // Stage 1 done: a test with new questions and no hints. One wrong answer of three still passes.
  assert.match(lastTutor(st).text, /short test[\s\S]*Question 1 of 3/)
  await say('hint')
  assert.match(lastTutor(st).text, /no hints/)
  await say('400')
  await say('2,000')
  await say('12')
  assert.match(lastTutor(st).text, /2 of 3\. Passed[\s\S]*project/)
  assert.deepEqual(st.learn.topics[0].stages[0].test, { score: 2, total: 3, passed: true })
  // The missed idea is taught again before moving on.
  assert.match(lastTutor(st).text, /Back to Compound interest/)
  await say('1210')
  await say('You get interest on the interest too.')

  for (const [answer, explanation] of [
    ['A', 'Starting early gives the money more years to grow.'],
    ['-2%', 'Prices rise faster, so the money can buy less.'],
    ['5', 'The fee is taken every year, so it compounds against you.'],
  ]) {
    await say(answer)
    await say(explanation)
  }
  // Stage 2 test failed: the missed ideas are taught again, then the test comes back.
  await say('B')
  await say('skip')
  await say('7.5')
  assert.match(lastTutor(st).text, /1 of 3\. You need 2 to pass[\s\S]*Back to/)
  assert.equal(st.learn.topics[0].stages[1].test?.passed, false)
  await say('A')
  await say('Starting early gives the money more years to grow.')
  await say('-2')
  await say('Prices rise faster than the savings, so the money can buy less.')
  assert.match(lastTutor(st).text, /Question 1 of 3/)
  await say('I think A')
  await say('5')
  await say('7.5%')
  assert.equal(st.learn.topics[0].stages[1].test?.passed, true)
  let topic = st.learn.topics[0]
  assert.equal(topic.mastered, 6)
  // Every concept mastered, but no project approved yet: the level waits for members.
  assert.equal(topic.earnedLevel, 'Expert')
  assert.equal(topic.level, 'Competent')

  // Projects become proofs; two members approve them.
  await s.ok('ana', 'POST', `learn/topics/${id}/projects`, { stage: 0, text: 'My bank pays 6%: 1,000 becomes 1,791 in 10 years and 5,743 in 30.' })
  assert.equal((await s.call('ana', 'POST', `learn/topics/${id}/projects`, { stage: 0, text: 'Again, the same project.' })).status, 409)
  await s.ok('ana', 'POST', `learn/topics/${id}/projects`, { stage: 1, text: 'My plan: 50 a month into a 7% fund, 0.5% fee, real return about 1.5%.' })
  st = await s.state('ana')
  assert.deepEqual(st.proofs.map((p) => p.challengeTitle).sort(), [
    'Learn · Money that grows · How money grows',
    'Learn · Money that grows · Making it work for you',
  ])
  for (const who of ['ben', 'cy']) {
    await s.signup(who)
    for (const p of (await s.state(who)).reviewQueue) await s.ok(who, 'POST', `proofs/${p.id}/review`, { verdict: 'approve' })
  }
  st = await s.state('ana')
  topic = st.learn.topics[0]
  assert.equal(topic.level, 'Expert')
  assert.ok(st.points.verified >= 100)

  // Twenty days later the first concepts have faded: the tutor reviews them first.
  s.advance(20 * DAY)
  st = await s.state('ana')
  assert.ok(st.learn.topics[0].due > 0)
  await say('ready')
  assert.match(lastTutor(st).text, /Quick review/)
})

test('AI tutor: roadmap, judged answers, failures and limits', async () => {
  const replies: (L.TutorTurn | null)[] = []
  const tutor: L.Tutor = {
    plan: async ({ subject }) =>
      L.validateRoadmap({
        title: `${subject} to expert`,
        summary: 's',
        stages: [
          { title: 'One', goal: 'g', concepts: [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }], project: 'p1' },
          { title: 'Two', goal: 'g', concepts: [{ id: 'c', label: 'Gamma' }, { id: 'd', label: 'Delta' }], project: 'p2' },
        ],
      }),
    reply: async (input) => {
      assert.ok(input.concepts.every((c) => typeof c.mastery === 'number'))
      return replies.shift() ?? null
    },
  }
  const s = setup(tutor)
  await s.signup('ana')
  let st = (await s.ok('ana', 'POST', 'learn/topics', { subject: 'Guitar', goal: 'Play with a band', background: 'none' })).snapshot
  const topic = st.learn.topics[0]
  assert.equal(topic.title, 'Guitar to expert')
  assert.equal(topic.engine, 'ai')
  // Opening turn fails: a plain opening is written instead.
  st = (await s.ok('ana', 'POST', `learn/topics/${topic.id}/begin`)).snapshot
  assert.match(lastTutor(st).text, /beginning with Alpha/)

  replies.push({ reply: 'Right!', canvas: null, assessments: [{ conceptId: 'a', result: 'correct' }] })
  st = (await s.ok('ana', 'POST', `learn/topics/${topic.id}/messages`, { text: 'An answer' })).snapshot
  assert.equal(st.learn.topics[0].stages[0].concepts[0].mastery, 35)

  // A failed turn is reported and the message is not stored.
  const before = st.learn.topics[0].messages.length
  assert.equal((await s.call('ana', 'POST', `learn/topics/${topic.id}/messages`, { text: 'Hello?' })).status, 503)
  assert.equal((await s.state('ana')).learn.topics[0].messages.length, before)

  // Ownership and limits.
  await s.signup('ben')
  assert.equal((await s.call('ben', 'POST', `learn/topics/${topic.id}/messages`, { text: 'hi' })).status, 404)
  assert.equal((await s.call('ben', 'DELETE', `learn/topics/${topic.id}`)).status, 404)
  for (let i = 1; i < L.LEARN_LIMITS.maxTopics; i++) await s.ok('ana', 'POST', 'learn/topics', { subject: `Topic ${i}` })
  assert.equal((await s.call('ana', 'POST', 'learn/topics', { subject: 'One too many' })).status, 429)
  await s.ok('ana', 'DELETE', `learn/topics/${topic.id}`)
  assert.equal((await s.state('ana')).learn.topics.length, L.LEARN_LIMITS.maxTopics - 1)
})

test('without the AI tutor only subjects with a built-in course start', async () => {
  const s = setup()
  await s.signup('ana')
  assert.equal((await s.call('ana', 'POST', 'learn/topics', { subject: 'Guitar' })).status, 503)
  assert.equal((await s.call('ana', 'POST', 'learn/topics', { courseId: 'nope' })).status, 404)
  const st = (await s.ok('ana', 'POST', 'learn/topics', { subject: 'Como funciona a automação no YouTube' })).snapshot
  assert.equal(st.learn.topics[0].courseId, 'youtube-automation')
})
