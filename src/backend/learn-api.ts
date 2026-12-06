// Self-study endpoints and the part of the snapshot they own.
// Tutor calls can take seconds, so they run before the database transaction.

import type { Ctx } from './api'
import { transaction } from './db'
import { randomId } from './crypto'
import { HttpError, field, int, optionalUrl, str } from './http'
import * as R from './rules'
import {
  LEARN_LIMITS,
  allConcepts,
  applyAssessment,
  conceptStatus,
  effectiveMastery,
  isDue,
  topicLevel,
  type Canvas,
  type ConceptState,
  type Level,
  type MasteryRow,
  type Roadmap,
  type TutorTurn,
} from './learn'
import { COURSES, builtinTurn, findCourse, initialBuiltinState, matchCourse, readBuiltinState, testPassed, type Course } from './courses'

type Member = { id: string }

export type LearnTopic = {
  id: string
  title: string
  summary: string
  courseId: string | null
  engine: 'ai' | 'builtin'
  level: Level
  /** The level the knowledge map alone would give; higher than `level` until projects are approved. */
  earnedLevel: Level
  mastered: number
  conceptsTotal: number
  due: number
  minutes: number
  updatedAt: number
  stages: {
    title: string
    goal: string
    concepts: { id: string; label: string; mastery: number; status: ConceptState['status']; due: boolean }[]
    project: { brief: string; status: 'none' | 'pending' | 'validated' | 'rejected' }
    /** Latest stage test (built-in courses; the AI tutor tests in the conversation). */
    test: { score: number; total: number; passed: boolean } | null
  }[]
  messages: { id: number; role: 'tutor' | 'member'; text: string; canvas: Canvas | null; createdAt: number }[]
}

export type LearnSnapshot = {
  tutorMode: 'ai' | 'builtin'
  courses: { id: string; title: string; summary: string; blurb: string; focus: string; concepts: number; started: boolean }[]
  topics: LearnTopic[]
  messagesToday: number
  messagesPerDay: number
}

type TopicRow = {
  id: string
  user_id: string
  course_id: string | null
  engine: 'ai' | 'builtin'
  roadmap: string
  state: string
  seconds: number
  last_message_at: number | null
  created_at: number
  updated_at: number
}

export const projectChallengeId = (topicId: string, stage: number) => `learn:${topicId}:${stage}`

/** Proof title for a project ("Learn · Money that grows · How money grows"), or null if the id is not a project. */
export function projectTitle(ctx: Ctx, challengeId: string): string | null {
  const m = challengeId.match(/^learn:([\w-]+):(\d+)$/)
  if (!m) return null
  const row = ctx.db.get<{ roadmap: string }>('SELECT roadmap FROM learn_topics WHERE id = ?', m[1])
  if (!row) return 'Learning project'
  const r = JSON.parse(row.roadmap) as Roadmap
  return `Learn · ${r.title} · ${r.stages[Number(m[2])]?.title ?? 'Project'}`
}

function ownTopic(ctx: Ctx, u: Member, id: string): TopicRow {
  const t = ctx.db.get<TopicRow>('SELECT * FROM learn_topics WHERE id = ? AND user_id = ?', id, u.id)
  if (!t) throw new HttpError(404, 'Topic not found.')
  return t
}

function masteryRows(ctx: Ctx, topicId: string): Map<string, MasteryRow> {
  return new Map(
    ctx.db
      .all<{ concept_id: string; mastery: number; successes: number; last_practiced: number }>(
        'SELECT concept_id, mastery, successes, last_practiced FROM learn_mastery WHERE topic_id = ?',
        topicId
      )
      .map((r) => [r.concept_id, { mastery: Number(r.mastery), successes: Number(r.successes), lastPracticed: Number(r.last_practiced) }])
  )
}

function conceptStates(roadmap: Roadmap, rows: Map<string, MasteryRow>, now: number): ConceptState[] {
  return roadmap.stages.flatMap((st, stage) =>
    st.concepts.map((c) => {
      const row = rows.get(c.id)
      // Whole points: a few seconds of fading must not undo what was just mastered.
      const mastery = row ? Math.round(effectiveMastery(row, now)) : 0
      return { id: c.id, label: c.label, stage, mastery, status: conceptStatus(mastery, Boolean(row)), due: row ? isDue(row, now) : false }
    })
  )
}

function messagesInLastDay(ctx: Ctx, u: Member): number {
  const r = ctx.db.get<{ n: number }>(
    `SELECT COUNT(*) AS n FROM learn_messages m JOIN learn_topics t ON t.id = m.topic_id
     WHERE t.user_id = ? AND m.role = 'member' AND m.created_at > ?`,
    u.id,
    ctx.now() - 86_400_000
  )
  return Number(r?.n ?? 0)
}

// ── Snapshot ─────────────────────────────────────────────────────────

export function learnSnapshot(ctx: Ctx, u: Member): LearnSnapshot {
  const now = ctx.now()
  const rows = ctx.db.all<TopicRow>('SELECT * FROM learn_topics WHERE user_id = ? ORDER BY updated_at DESC', u.id)
  const topics = rows.map((t): LearnTopic => {
    const roadmap = JSON.parse(t.roadmap) as Roadmap
    const concepts = conceptStates(roadmap, masteryRows(ctx, t.id), now)
    const projects = roadmap.stages.map((_, i) => {
      const p = ctx.db.get<{ status: 'pending' | 'validated' | 'rejected' }>(
        'SELECT status FROM proofs WHERE user_id = ? AND challenge_id = ? ORDER BY created_at DESC LIMIT 1',
        u.id,
        projectChallengeId(t.id, i)
      )
      return p?.status ?? 'none'
    })
    const tests = t.engine === 'builtin' ? readBuiltinState(t.state).tests : {}
    const mastered = concepts.filter((c) => c.status === 'mastered').length
    const lvl = topicLevel(concepts.length ? mastered / concepts.length : 0, projects.filter((p) => p === 'validated').length, projects.length)
    const messages = ctx.db
      .all<{ id: number; role: 'tutor' | 'member'; text: string; canvas: string | null; created_at: number }>(
        `SELECT * FROM (SELECT id, role, text, canvas, created_at FROM learn_messages WHERE topic_id = ? ORDER BY id DESC LIMIT ?) ORDER BY id`,
        t.id,
        LEARN_LIMITS.messagesInSnapshot
      )
      .map((m) => ({ id: Number(m.id), role: m.role, text: m.text, canvas: m.canvas ? (JSON.parse(m.canvas) as Canvas) : null, createdAt: Number(m.created_at) }))
    return {
      id: t.id,
      title: roadmap.title,
      summary: roadmap.summary,
      courseId: t.course_id,
      engine: t.engine,
      level: lvl.level,
      earnedLevel: lvl.earned,
      mastered,
      conceptsTotal: concepts.length,
      due: concepts.filter((c) => c.due).length,
      minutes: Math.round(Number(t.seconds) / 60),
      updatedAt: Number(t.updated_at),
      stages: roadmap.stages.map((st, i) => ({
        title: st.title,
        goal: st.goal,
        concepts: concepts
          .filter((c) => c.stage === i)
          .map((c) => ({ id: c.id, label: c.label, mastery: Math.round(c.mastery), status: c.status, due: c.due })),
        project: { brief: st.project, status: projects[i] },
        test: tests[i] ? { ...tests[i], passed: testPassed(tests[i]) } : null,
      })),
      messages,
    }
  })
  const started = new Set(rows.map((r) => r.course_id).filter(Boolean))
  return {
    tutorMode: ctx.tutor ? 'ai' : 'builtin',
    courses: COURSES.map((c) => ({
      id: c.id,
      title: c.roadmap.title,
      summary: c.roadmap.summary,
      blurb: c.blurb,
      focus: c.focus,
      concepts: allConcepts(c.roadmap).length,
      started: started.has(c.id),
    })),
    topics,
    messagesToday: messagesInLastDay(ctx, u),
    messagesPerDay: LEARN_LIMITS.messagesPerDay,
  }
}

// ── Tutor turns ──────────────────────────────────────────────────────

const OPENING_FALLBACK = (r: Roadmap) =>
  `Let us start ${r.title}. Stage 1 is “${r.stages[0].title}”, beginning with ${r.stages[0].concepts[0].label}. Say “go” and I will explain it.`

/** Runs one tutor turn. Returns the turn and the next built-in state (unchanged for the AI tutor). */
async function runTurn(ctx: Ctx, topic: TopicRow, roadmap: Roadmap, message: string | null): Promise<{ turn: TutorTurn; state: string } | null> {
  const now = ctx.now()
  const rows = masteryRows(ctx, topic.id)
  const concepts = conceptStates(roadmap, rows, now)
  const course = findCourse(topic.course_id)

  if (topic.engine === 'ai' && ctx.tutor) {
    const history = ctx.db
      .all<{ role: 'tutor' | 'member'; text: string }>(
        'SELECT * FROM (SELECT id, role, text FROM learn_messages WHERE topic_id = ? ORDER BY id DESC LIMIT ?) ORDER BY id',
        topic.id,
        LEARN_LIMITS.historyForTutor
      )
      .map((m) => ({ role: m.role, text: m.text }))
    const turn = await ctx.tutor.reply({ roadmap, concepts, history, message }).catch(() => null)
    if (turn) return { turn, state: topic.state }
  }
  // Built-in courses keep working without the AI (or when it fails).
  if (course) {
    const state = readBuiltinState(topic.state)
    const due = new Set(concepts.filter((c) => c.due).map((c) => c.id))
    const out = builtinTurn(course, state, concepts, due, message)
    return { turn: out.turn, state: JSON.stringify(out.state) }
  }
  if (message === null) return { turn: { reply: OPENING_FALLBACK(roadmap), canvas: null, assessments: [] }, state: topic.state }
  return null
}

function saveTurn(ctx: Ctx, topic: TopicRow, message: string | null, result: { turn: TutorTurn; state: string }) {
  const now = ctx.now()
  transaction(ctx.db, () => {
    if (message !== null) {
      ctx.db.run("INSERT INTO learn_messages (topic_id, role, text, canvas, created_at) VALUES (?, 'member', ?, NULL, ?)", topic.id, message, now)
    }
    ctx.db.run(
      "INSERT INTO learn_messages (topic_id, role, text, canvas, created_at) VALUES (?, 'tutor', ?, ?, ?)",
      topic.id,
      result.turn.reply,
      result.turn.canvas ? JSON.stringify(result.turn.canvas) : null,
      now
    )
    const rows = masteryRows(ctx, topic.id)
    for (const a of result.turn.assessments) {
      const next = applyAssessment(rows.get(a.conceptId), a.result, now)
      ctx.db.run(
        `INSERT INTO learn_mastery (topic_id, concept_id, mastery, successes, last_practiced) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(topic_id, concept_id) DO UPDATE SET mastery = excluded.mastery, successes = excluded.successes, last_practiced = excluded.last_practiced`,
        topic.id,
        a.conceptId,
        next.mastery,
        next.successes,
        next.lastPracticed
      )
    }
    // Time with the tutor: gaps between messages, each capped so a tab left open does not count.
    const gap = message !== null && topic.last_message_at ? Math.min(now - Number(topic.last_message_at), 5 * 60_000) : 0
    ctx.db.run(
      'UPDATE learn_topics SET state = ?, seconds = seconds + ?, last_message_at = ?, updated_at = ? WHERE id = ?',
      result.state,
      Math.round(Math.max(0, gap) / 1000),
      now,
      now,
      topic.id
    )
  })
}

// ── Endpoints ────────────────────────────────────────────────────────

/**
 * Creates a topic from what the member wants to learn ({subject, goal, background}) and writes its
 * program. With the AI tutor, Claude writes it for any subject; without it, the subject has to match
 * a built-in course. Nothing is taught yet: the member reads the program first, then begins.
 */
export async function startTopic(ctx: Ctx, u: Member, body: unknown): Promise<string> {
  const n = ctx.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM learn_topics WHERE user_id = ?', u.id)
  if (Number(n?.n) >= LEARN_LIMITS.maxTopics) throw new HttpError(429, `You can have up to ${LEARN_LIMITS.maxTopics} topics. Remove one to start another.`)

  let roadmap: Roadmap
  let course: Course | undefined
  if (field(body, 'courseId') !== undefined) {
    course = findCourse(String(field(body, 'courseId')))
    if (!course) throw new HttpError(404, 'That course does not exist.')
  } else {
    const subject = str(body, 'subject', 2, 200, 'What you want to learn')
    const goal = typeof field(body, 'goal') === 'string' ? str(body, 'goal', 0, 500, 'Goal') : ''
    const background = typeof field(body, 'background') === 'string' ? str(body, 'background', 0, 500, 'Background') : ''
    if (!ctx.tutor) {
      course = matchCourse(`${subject} ${goal}`)
      if (!course) {
        throw new HttpError(
          503,
          `The AI tutor is off here, so only these subjects can be taught: ${COURSES.map((c) => c.roadmap.title).join('; ')}. With the AI tutor on, any subject works.`
        )
      }
    }
    if (!course) {
      const r = await ctx.tutor!.plan({ subject, goal, background })
      if (!r) throw new HttpError(503, 'The tutor could not write your program right now. Try again in a moment.')
      roadmap = r
    }
  }
  if (course) {
    if (ctx.db.get('SELECT 1 AS x FROM learn_topics WHERE user_id = ? AND course_id = ?', u.id, course.id)) {
      throw new HttpError(409, `You already have “${course.roadmap.title}” in your learning space.`)
    }
    roadmap = course.roadmap
  }

  const now = ctx.now()
  ctx.db.run(
    'INSERT INTO learn_topics (id, user_id, course_id, engine, roadmap, state, seconds, last_message_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, NULL, ?, ?)',
    randomId(),
    u.id,
    course?.id ?? null,
    course && !ctx.tutor ? 'builtin' : 'ai',
    JSON.stringify(roadmap!),
    JSON.stringify(initialBuiltinState()),
    now,
    now
  )
  return `Your program for ${roadmap!.title} is ready.`
}

/** The first lesson, once the member has read the program. */
export async function beginTopic(ctx: Ctx, u: Member, topicId: string): Promise<void> {
  const topic = ownTopic(ctx, u, topicId)
  if (ctx.db.get('SELECT 1 AS x FROM learn_messages WHERE topic_id = ?', topic.id)) throw new HttpError(409, 'This topic has already started.')
  const opening = await runTurn(ctx, topic, JSON.parse(topic.roadmap) as Roadmap, null)
  if (!opening) throw new HttpError(503, 'The tutor is unavailable right now. Try again in a moment.')
  saveTurn(ctx, topic, null, opening)
}

export async function sendMessage(ctx: Ctx, u: Member, topicId: string, body: unknown): Promise<void> {
  const topic = ownTopic(ctx, u, topicId)
  const text = str(body, 'text', 1, LEARN_LIMITS.messageChars, 'Message')
  if (messagesInLastDay(ctx, u) >= LEARN_LIMITS.messagesPerDay) {
    throw new HttpError(429, `That is ${LEARN_LIMITS.messagesPerDay} messages in a day. Rest; the tutor will be here tomorrow.`)
  }
  const result = await runTurn(ctx, topic, JSON.parse(topic.roadmap) as Roadmap, text)
  if (!result) throw new HttpError(503, 'The tutor is unavailable right now. Your message was not sent; try again in a moment.')
  saveTurn(ctx, topic, text, result)
}

/** A stage project becomes a proof that two other members review. */
export function submitProject(ctx: Ctx, u: Member, topicId: string, body: unknown, day: string): string {
  const topic = ownTopic(ctx, u, topicId)
  const roadmap = JSON.parse(topic.roadmap) as Roadmap
  const stage = int(body, 'stage', 0, roadmap.stages.length - 1)
  const text = str(body, 'text', 10, 500, 'Description')
  const url = optionalUrl(body, 'url')
  const cid = projectChallengeId(topic.id, stage)
  const open = ctx.db.get<{ status: string }>(
    "SELECT status FROM proofs WHERE user_id = ? AND challenge_id = ? AND status IN ('pending', 'validated') LIMIT 1",
    u.id,
    cid
  )
  if (open) throw new HttpError(409, open.status === 'validated' ? 'This project is already verified.' : 'This project is already waiting for review.')
  const n = ctx.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM proofs WHERE user_id = ? AND day = ?', u.id, day)
  if (Number(n?.n) >= R.PROOFS_PER_DAY) throw new HttpError(429, `You can submit up to ${R.PROOFS_PER_DAY} proofs a day.`)
  ctx.db.run(
    "INSERT INTO proofs (id, user_id, challenge_id, text, url, status, day, created_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)",
    randomId(),
    u.id,
    cid,
    text,
    url,
    day,
    ctx.now()
  )
  ctx.db.run('UPDATE learn_topics SET updated_at = ? WHERE id = ?', ctx.now(), topic.id)
  return 'Project submitted. Two other members need to approve it.'
}

export function deleteTopic(ctx: Ctx, u: Member, topicId: string) {
  ownTopic(ctx, u, topicId)
  ctx.db.run('DELETE FROM learn_messages WHERE topic_id = ?', topicId)
  ctx.db.run('DELETE FROM learn_mastery WHERE topic_id = ?', topicId)
  ctx.db.run('DELETE FROM learn_topics WHERE id = ?', topicId)
}
