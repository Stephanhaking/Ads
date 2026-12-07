'use client'

// Self-study: a personal learning space with a tutor that teaches by conversation,
// draws on a canvas, keeps a knowledge map of what the member really knows,
// and turns each stage into a project that other members verify.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowUp, Clock, PenLine, Sparkles, Trash2, RotateCcw, Check, Play, Radio } from 'lucide-react'
import type { LearnTopic } from '@/backend/learn-api'
import { LEARN_LIMITS, LEVELS, type Canvas } from '@/backend/learn'
import { useStore, useSnapshot } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button, Empty, Field, Meter, PageTitle, Section, Tag, inputClass } from './kit'
import { CanvasView, canvasDuration } from './canvas'
import { LiveTutor } from './live'
import { takeOnce } from '@/lib/once'

export function LearnScreen() {
  const s = useSnapshot()
  const [openId, setOpenId] = useState<string | null>(() => takeOnce('open-topic'))
  const topic = s.learn.topics.find((t) => t.id === openId)
  if (topic) return <TopicView topic={topic} onBack={() => setOpenId(null)} />
  return <LearnHome open={(id) => { setOpenId(id); window.scrollTo({ top: 0 }) }} />
}

// ── The learning space ───────────────────────────────────────────────

function LearnHome({ open }: { open: (id: string) => void }) {
  const s = useSnapshot()
  const { topics } = s.learn
  const due = topics.reduce((n, t) => n + t.due, 0)

  return (
    <div className="mx-auto max-w-[760px]">
      <PageTitle eyebrow="Learn" title="Learn anything. Prove it.">
        Say what you want to learn. The tutor writes your program, teaches it one idea at a time, tests you to make sure it stuck, and gives you projects that
        other members verify.
      </PageTitle>

      <NewSubject open={open} />

      <Section title="Your learning space" aside={due > 0 ? <span className="num text-pending">{due} to review</span> : <span className="num">{topics.length}/{LEARN_LIMITS.maxTopics}</span>}>
        {topics.length === 0 ? (
          <Empty>Your subjects will be here, with how much of each you really know.</Empty>
        ) : (
          <ul>
            {topics.map((t) => (
              <li key={t.id}>
                <button onClick={() => open(t.id)} className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-b border-border py-3.5 text-left">
                  <span className="min-w-0">
                    <span className="block truncate text-[16px] font-semibold group-hover:underline">{t.title}</span>
                    <span className="num mt-0.5 flex flex-wrap items-center gap-x-3 text-[11.5px] text-muted-foreground">
                      {t.messages.length === 0 ? (
                        <span className="text-primary">Program ready · not started</span>
                      ) : (
                        <span>
                          {t.mastered}/{t.conceptsTotal} mastered
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {t.minutes} min
                      </span>
                      {t.due > 0 && <span className="text-pending">{t.due} fading</span>}
                    </span>
                  </span>
                  <LevelTag topic={t} />
                  <Meter value={t.mastered} max={t.conceptsTotal} className="col-span-2" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="How it works">
        <ol className="grid gap-4 text-[14px] leading-relaxed sm:grid-cols-2">
          {[
            ['Your program', 'From what you describe, the tutor writes a program of study: stages, the ideas in each, and a project at the end of each stage. You read it before you start.'],
            ['Taught, then checked', 'Each idea is explained first, with a picture when it helps. Then a question checks you understood it, and you explain it back in your own words.'],
            ['Tested', 'Every stage ends with a short test: new cases, no hints. Below two thirds right, the tutor goes back over what you missed.'],
            ['Proved', 'What you learn fades, so the map shows what to review. Advanced and Expert need projects other members approve.'],
          ].map(([h, p], i) => (
            <li key={h}>
              <span className="num text-[11px] text-primary">0{i + 1}</span>
              <div className="font-semibold">{h}</div>
              <p className="mt-0.5 text-muted-foreground">{p}</p>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  )
}

function NewSubject({ open }: { open: (id: string) => void }) {
  const s = useSnapshot()
  const act = useStore((st) => st.act)
  const busy = useStore((st) => st.busy)
  const { topics, courses, tutorMode } = s.learn
  const [subject, setSubject] = useState('')
  const [goal, setGoal] = useState('')
  const [background, setBackground] = useState('')
  const [working, setWorking] = useState(false)
  const full = topics.length >= LEARN_LIMITS.maxTopics

  return (
    <Section title="What do you want to learn?">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          setWorking(true)
          const before = new Set(topics.map((t) => t.id))
          if (await act('POST', 'learn/topics', { subject, goal, background })) {
            const created = useStore.getState().snapshot?.learn.topics.find((t) => !before.has(t.id))
            setSubject('')
            setGoal('')
            setBackground('')
            if (created) open(created.id)
          }
          setWorking(false)
        }}
      >
        <Field id="learn-subject" label="Describe it in your own words">
          <textarea
            id="learn-subject"
            className={cn(inputClass, 'min-h-[76px] py-2.5 leading-relaxed')}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={200}
            placeholder="Economics for my first year at university · Python from zero · how YouTube automation channels make money"
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="learn-goal" label="Where do you want to get? (optional)">
            <input id="learn-goal" className={cn(inputClass, 'h-10')} value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={500} placeholder="Pass the exam in June" />
          </Field>
          <Field id="learn-bg" label="What do you already know? (optional)">
            <input id="learn-bg" className={cn(inputClass, 'h-10')} value={background} onChange={(e) => setBackground(e.target.value)} maxLength={500} placeholder="Nothing yet" />
          </Field>
        </div>
        {tutorMode === 'builtin' && (
          <div className="rounded-md border border-dashed border-border px-3 py-2.5 text-[13px] leading-snug text-muted-foreground">
            The AI tutor is off here, so it can only teach the subjects below. With it on, the tutor writes a program for any subject you describe.
            <div className="mt-2 flex flex-wrap gap-1.5">
              {courses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={c.started}
                  onClick={() => setSubject(c.title)}
                  className="rounded-full border border-border bg-card px-2.5 py-1 text-[12.5px] text-foreground hover:border-foreground/40 disabled:opacity-50"
                >
                  {c.title}
                  {c.started && ' · started'}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy || full || subject.trim().length < 2}>
            <Sparkles className="h-4 w-4" />
            {working ? 'Writing your program…' : 'Write my program'}
          </Button>
          {full && <span className="text-[12.5px] text-muted-foreground">You have {LEARN_LIMITS.maxTopics} subjects. Delete one to start another.</span>}
        </div>
      </form>
    </Section>
  )
}

function LevelTag({ topic: t }: { topic: LearnTopic }) {
  const i = LEVELS.indexOf(t.level)
  return <Tag tone={i >= 3 ? 'verified' : i >= 2 ? 'primary' : 'neutral'}>{t.level}</Tag>
}

// ── One topic: conversation, canvas, knowledge map, projects ────────

const OPTIMISTIC_ID = -1

function TopicView({ topic: t, onBack }: { topic: LearnTopic; onBack: () => void }) {
  const s = useSnapshot()
  const act = useStore((st) => st.act)
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const [pinned, setPinned] = useState<number | null>(null)
  const [view, setView] = useState<'tutor' | 'map'>('tutor')
  const [mode, setModeState] = useState<'live' | 'chat'>(() => {
    try {
      return localStorage.getItem('learn-view') === 'chat' ? 'chat' : 'live'
    } catch {
      return 'live'
    }
  })
  const setMode = (m: 'live' | 'chat') => {
    setModeState(m)
    try {
      localStorage.setItem('learn-view', m)
    } catch {
      // Only a convenience.
    }
  }
  const played = useRef(new Set<number>())
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  // Messages already there when the topic opened are shown as they are; new tutor messages play.
  const [seenUpTo] = useState(() => Math.max(0, ...t.messages.map((m) => m.id)))
  const isFresh = (id: number | null) => id !== null && id > seenUpTo
  const shouldPlay = useCallback((id: number) => id > seenUpTo && !played.current.has(id), [seenUpTo])
  const markPlayed = useCallback((id: number) => void played.current.add(id), [])
  // Keep the newest words in view while they are written, unless the member scrolled up to read.
  const follow = useCallback(() => {
    const el = end.current
    if (!el) return
    // Where the words should stay: above the answer box (and the tab bar on phones).
    const target = window.innerHeight - (window.innerWidth >= 1024 ? 150 : 230)
    const below = el.getBoundingClientRect().bottom - target
    if (below > 0 && below < 320) window.scrollBy({ top: below })
  }, [])

  const canvases = useMemo(() => t.messages.filter((m) => m.canvas), [t.messages])
  const shown: Canvas | null = (canvases.find((m) => m.id === pinned) ?? canvases.at(-1))?.canvas ?? null
  const shownId = pinned ?? canvases.at(-1)?.id ?? null
  const left = s.learn.messagesPerDay - s.learn.messagesToday

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [t.messages.length, thinking])

  const send = async (msg: string) => {
    const body = msg.trim()
    if (!body || thinking) return
    setText('')
    setThinking(true)
    setPinned(null)
    const ok = await act('POST', `learn/topics/${t.id}/messages`, { text: body }, (snap) => ({
      ...snap,
      learn: {
        ...snap.learn,
        topics: snap.learn.topics.map((x) =>
          x.id === t.id ? { ...x, messages: [...x.messages, { id: OPTIMISTIC_ID, role: 'member', text: body, canvas: null, createdAt: Date.now() }] } : x
        ),
      },
    }))
    if (!ok) setText(body)
    setThinking(false)
    input.current?.focus()
  }

  if (t.messages.length === 0) return <ProgramView topic={t} onBack={onBack} />

  if (mode === 'live')
    return (
      <div>
        <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Learning space
        </button>
        <h1 className="mt-2 text-center text-[20px] font-bold leading-tight tracking-[-0.02em] sm:text-[24px]">{t.title}</h1>
        <div className="mt-3">
          <LiveTutor topic={t} shouldPlay={shouldPlay} markPlayed={markPlayed} onChat={() => setMode('chat')} />
        </div>
      </div>
    )

  return (
    <div>
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Learning space
      </button>
      <header className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] sm:text-[30px]">{t.title}</h1>
          {t.summary && <p className="mt-1 max-w-[64ch] text-[14px] leading-relaxed text-muted-foreground">{t.summary}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('live')}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-[12.5px] font-medium text-primary-foreground"
          >
            <Radio className="h-3.5 w-3.5" /> Live
          </button>
          <LevelTag topic={t} />
          <span className="num text-[11.5px] text-muted-foreground">
            {t.mastered}/{t.conceptsTotal} · {t.minutes} min
          </span>
        </div>
      </header>
      {t.level !== t.earnedLevel && (
        <p className="mt-3 border-l-[3px] border-pending bg-pending/[0.07] px-3 py-2 text-[13px] leading-snug">
          Your map says <strong>{t.earnedLevel}</strong>. It becomes your level when members approve your {t.earnedLevel === 'Expert' ? 'projects' : 'first project'}.
        </p>
      )}

      <div className="mt-5 inline-flex rounded-md bg-muted p-0.5 lg:hidden" role="tablist">
        {(['tutor', 'map'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn('rounded-[5px] px-4 py-1 text-[13px]', view === v ? 'bg-card font-semibold' : 'text-muted-foreground')}>
            {v === 'tutor' ? 'Tutor' : 'Map & projects'}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        {/* Conversation */}
        <section aria-label="Conversation with the tutor" className={cn('min-w-0', view !== 'tutor' && 'hidden lg:block')}>
          <ol className="space-y-4">
            {t.messages.map((m) => (
              <li key={m.id} className={cn('flex', m.role === 'member' && 'justify-end')}>
                {m.role === 'member' ? (
                  <p className={cn('max-w-[85%] whitespace-pre-wrap break-words rounded-lg rounded-br-sm bg-foreground px-3.5 py-2 text-[15px] leading-relaxed text-background', m.id === OPTIMISTIC_ID && 'opacity-70')}>
                    {m.text}
                  </p>
                ) : (
                  <TutorMessage
                    m={m}
                    fresh={isFresh(m.id)}
                    onTick={follow}
                    pinned={shownId === m.id}
                    onPin={() => setPinned(m.id)}
                  />
                )}
              </li>
            ))}
            {thinking && (
              <li aria-live="polite" className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" style={{ animationDelay: `${i * 160}ms` }} />
                  ))}
                </span>
                Tutor is thinking
              </li>
            )}
          </ol>
          <div ref={end} />

          <form
            className="sticky bottom-[76px] z-10 mt-6 border-t border-border bg-background/95 pb-2 pt-3 backdrop-blur lg:bottom-0"
            onSubmit={(e) => {
              e.preventDefault()
              send(text)
            }}
          >
            <div className="mb-2 flex flex-wrap gap-1.5">
              {(t.engine === 'builtin' ? ['Hint', 'Show answer'] : ['Explain it differently', 'Give me an example', 'Test me']).map((q) => (
                <button key={q} type="button" disabled={thinking} onClick={() => send(q)} className="rounded-full border border-border px-2.5 py-1 text-[12px] text-muted-foreground hover:border-foreground/40 hover:text-foreground">
                  {q}
                </button>
              ))}
              <span className="num ml-auto self-center text-[11px] text-faint">{left} left today</span>
            </div>
            <div className="flex items-end gap-2">
              <textarea
                ref={input}
                aria-label="Your answer or question"
                rows={1}
                className={cn(inputClass, 'max-h-40 min-h-[44px] resize-none py-2.5 leading-snug')}
                value={text}
                maxLength={LEARN_LIMITS.messageChars}
                onChange={(e) => {
                  setText(e.target.value)
                  e.target.style.height = 'auto'
                  e.target.style.height = `${e.target.scrollHeight}px`
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    send(text)
                  }
                }}
                placeholder="Answer, ask, or say what you do not get"
              />
              <Button type="submit" className="h-11 w-11 shrink-0 px-0" disabled={thinking || !text.trim() || left <= 0} aria-label="Send">
                <ArrowUp className="h-5 w-5" />
              </Button>
            </div>
          </form>
        </section>

        {/* Canvas, map and projects */}
        <aside className={cn('min-w-0 space-y-8 lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto lg:pr-1', view !== 'map' && 'hidden lg:block')}>
          <div className="hidden lg:block">
            <div className="label mb-2">Canvas</div>
            {shown ? (
              <CanvasView
                key={shownId}
                canvas={shown}
                animate={isFresh(shownId)}
                delay={lessonTiming(t.messages.find((x) => x.id === shownId) ?? { text: '', canvas: null }).bodyEnds}
              />
            ) : (
              <Empty>The tutor draws here when a picture helps.</Empty>
            )}
          </div>
          <KnowledgeMap topic={t} />
          <DeleteTopic topic={t} onDone={onBack} />
        </aside>
      </div>
    </div>
  )
}

const STATUS_STYLE = {
  new: 'border-border text-muted-foreground',
  learning: 'border-pending/50 text-foreground',
  practicing: 'border-primary/50 text-foreground',
  mastered: 'border-verified bg-verified text-white',
} as const

function KnowledgeMap({ topic: t }: { topic: LearnTopic }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div className="label">Knowledge map</div>
        <div className="flex gap-2.5 text-[10.5px] text-muted-foreground">
          {(['learning', 'practicing', 'mastered'] as const).map((k) => (
            <span key={k} className="inline-flex items-center gap-1">
              <span className={cn('h-2 w-2 rounded-full border', STATUS_STYLE[k])} />
              {k}
            </span>
          ))}
        </div>
      </div>
      <ol className="mt-3 space-y-5">
        {t.stages.map((st, i) => {
          const done = st.concepts.filter((c) => c.status === 'mastered').length
          return (
            <li key={i}>
              <div className="flex items-baseline gap-2">
                <span className="num text-[11px] text-muted-foreground">{i + 1}</span>
                <span className="text-[14.5px] font-semibold">{st.title}</span>
                <span className="num ml-auto text-[11px] text-muted-foreground">
                  {done}/{st.concepts.length}
                </span>
              </div>
              {st.goal && <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{st.goal}</p>}
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {st.concepts.map((c) => (
                  <li
                    key={c.id}
                    title={`${c.label}: ${c.status}, ${Math.round(c.mastery)}/100${c.due ? '. Fading: review it.' : ''}`}
                    className={cn('inline-flex items-center gap-1 rounded-[4px] border px-2 py-1 text-[12.5px]', STATUS_STYLE[c.status], c.due && 'border-dashed border-pending bg-transparent text-pending')}
                  >
                    {c.status === 'mastered' && !c.due && <Check className="h-3 w-3" />}
                    {c.due && <RotateCcw className="h-3 w-3" />}
                    {c.label}
                    {c.status !== 'new' && c.status !== 'mastered' && <span className="num text-[10px] text-muted-foreground">{Math.round(c.mastery)}</span>}
                  </li>
                ))}
              </ul>
              {st.test && (
                <p className={cn('num mt-2 text-[11.5px]', st.test.passed ? 'text-verified' : 'text-pending')}>
                  Stage test: {st.test.score}/{st.test.total} · {st.test.passed ? 'passed' : 'not passed yet'}
                </p>
              )}
              <Project topic={t} stage={i} ready={done === st.concepts.length && (t.engine === 'ai' || !!st.test?.passed)} />
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Project({ topic: t, stage, ready }: { topic: LearnTopic; stage: number; ready: boolean }) {
  const act = useStore((st) => st.act)
  const busy = useStore((st) => st.busy)
  const { brief, status } = t.stages[stage].project
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  if (!brief) return null
  return (
    <div className="mt-3 rounded-md border border-border bg-card px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span className="label">Project</span>
        <span className="ml-auto">
          {status === 'validated' && <Tag tone="verified">Verified</Tag>}
          {status === 'pending' && <Tag tone="pending">In review</Tag>}
          {status === 'rejected' && <Tag tone="stake">Not approved</Tag>}
          {status === 'none' && !ready && <Tag>{t.engine === 'builtin' ? 'After the stage test' : 'After the stage'}</Tag>}
        </span>
      </div>
      <p className="mt-1 text-[13px] leading-snug">{brief}</p>
      {(status === 'none' || status === 'rejected') && ready && !open && (
        <Button size="sm" className="mt-2" onClick={() => setOpen(true)}>
          {status === 'rejected' ? 'Submit again' : 'Submit project'}
        </Button>
      )}
      {open && (
        <form
          className="mt-2 space-y-2"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await act('POST', `learn/topics/${t.id}/projects`, { stage, text, url: url || undefined })) {
              setOpen(false)
              setText('')
              setUrl('')
            }
          }}
        >
          <textarea aria-label="What you did" className={cn(inputClass, 'min-h-[80px] py-2 text-[14px]')} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="What you did and what came out of it" />
          <input aria-label="Link (optional)" className={cn(inputClass, 'h-9 text-[14px]')} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https:// link to the work (optional)" />
          <p className="text-[11.5px] leading-snug text-muted-foreground">Two members check it, like any proof. Approved projects count as verified points.</p>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={busy || text.trim().length < 10}>
              Send for review
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

function DeleteTopic({ topic: t, onDone }: { topic: LearnTopic; onDone: () => void }) {
  const act = useStore((st) => st.act)
  return (
    <button
      onClick={async () => {
        if (!confirm(`Delete “${t.title}”? The conversation and the knowledge map go with it. Approved projects stay in your proofs.`)) return
        if (await act('DELETE', `learn/topics/${t.id}`)) onDone()
      }}
      className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground hover:text-stake"
    >
      <Trash2 className="h-3.5 w-3.5" /> Delete this topic
    </button>
  )
}

/** The program, shown before the first lesson so the member knows what is coming. */
function ProgramView({ topic: t, onBack }: { topic: LearnTopic; onBack: () => void }) {
  const act = useStore((st) => st.act)
  const [starting, setStarting] = useState(false)
  return (
    <div className="mx-auto max-w-[760px]">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Learning space
      </button>
      <div className="label mt-5">Your program</div>
      <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">{t.title}</h1>
      {t.summary && <p className="mt-2 max-w-[64ch] text-[15px] leading-relaxed text-muted-foreground">{t.summary}</p>}
      <p className="num mt-3 text-[12px] text-muted-foreground">
        {t.stages.length} stages · {t.conceptsTotal} ideas · {t.stages.length} projects
      </p>

      <ol className="mt-6 border-l border-foreground/20 pl-5">
        {t.stages.map((st, i) => (
          <li key={i} className="relative pb-7 last:pb-2">
            <span className="num absolute -left-[31px] top-0 flex h-5 w-5 items-center justify-center rounded-full border border-foreground/40 bg-background text-[10.5px]">{i + 1}</span>
            <h2 className="text-[17px] font-semibold leading-tight">{st.title}</h2>
            {st.goal && <p className="mt-1 text-[14px] leading-snug text-muted-foreground">{st.goal}</p>}
            <ol className="mt-2.5 space-y-1">
              {st.concepts.map((c, k) => (
                <li key={c.id} className="grid grid-cols-[28px_1fr] text-[14.5px]">
                  <span className="num text-[11.5px] leading-[22px] text-muted-foreground">
                    {i + 1}.{k + 1}
                  </span>
                  {c.label}
                </li>
              ))}
            </ol>
            <p className="mt-2.5 text-[13px] text-muted-foreground">
              <span className="font-semibold text-foreground">Stage test</span> · a few questions on new cases, no hints
            </p>
            {st.project.brief && (
              <p className="mt-1.5 rounded-md border border-border bg-card px-3 py-2 text-[13px] leading-snug">
                <span className="label mr-1.5">Project</span>
                {st.project.brief}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button
          size="lg"
          disabled={starting}
          onClick={async () => {
            setStarting(true)
            await act('POST', `learn/topics/${t.id}/begin`)
            setStarting(false)
          }}
        >
          <Play className="h-4 w-4" />
          {starting ? 'Preparing lesson 1…' : 'Start lesson 1'}
        </Button>
        <DeleteTopic topic={t} onDone={onBack} />
      </div>
    </div>
  )
}

// ── An explanation that plays out ────────────────────────────────────

/** Characters written per second: quick enough not to wait, slow enough to follow. */
const CPS = 170
const typeSeconds = (text: string) => text.length / CPS

/**
 * The order an explanation plays in, like a teacher at a board: the words, then the drawing,
 * then the closing question once the drawing is done. On a computer the drawing is beside the
 * conversation, on a phone inside the message; the timing is the same.
 */
function lessonTiming(m: { text: string; canvas: Canvas | null }) {
  const parts = m.text.split(/\n\n+/)
  const split = !!m.canvas && parts.length > 1
  const body = split ? parts.slice(0, -1).join('\n\n') : m.text
  const bodyEnds = typeSeconds(body)
  return {
    split,
    body,
    question: split ? (parts.at(-1) ?? '') : '',
    bodyEnds,
    questionStarts: bodyEnds + (m.canvas ? canvasDuration(m.canvas) : 0),
  }
}

/**
 * A tutor message. A new one is written in as you watch; on phones its drawing plays between the
 * explanation and the closing question, which is written once the drawing is done. Click to show all.
 */
function TutorMessage({
  m,
  fresh,
  onTick,
  pinned,
  onPin,
}: {
  m: LearnTopic['messages'][number]
  fresh: boolean
  onTick: () => void
  pinned: boolean
  onPin: () => void
}) {
  const reduced = useReducedMotion()
  const [skipped, setSkipped] = useState(false)
  const play = fresh && !reduced && !skipped
  const { split, body, question, bodyEnds, questionStarts } = lessonTiming(m)
  // On phones the drawing joins the page only when it starts, so no empty box waits below the words.
  const [drawing, setDrawing] = useState(!play)
  const board = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!play) return
    const id = setTimeout(() => setDrawing(true), bodyEnds * 1000)
    return () => clearTimeout(id)
  }, [play, bodyEnds])
  // When the drawing starts on a phone, bring it into view if the member is following along.
  useEffect(() => {
    const el = board.current
    if (!play || !drawing || !el || window.innerWidth >= 1024) return
    const top = el.getBoundingClientRect().top
    if (top > 0 && top < window.innerHeight + 200) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [play, drawing])

  return (
    <div className="min-w-0 max-w-[92%]" onClick={() => play && setSkipped(true)} title={play ? 'Click to show it all' : undefined}>
      <div className="label mb-1 text-primary">Tutor</div>
      <TypeText text={body} play={play} delay={0} onTick={onTick} />
      {m.canvas && (drawing || !play) && (
        <div ref={board} className="scroll-mt-20">
          <CanvasView canvas={m.canvas} animate={play} className={cn(split ? 'my-3' : 'mt-3', 'lg:hidden')} />
        </div>
      )}
      {split && <TypeText text={question} play={play} delay={questionStarts} onTick={onTick} className="mt-4" />}
      {m.canvas && (
        <button
          onClick={onPin}
          className={cn(
            'mt-2 hidden items-center gap-1.5 rounded-[4px] border px-2 py-1 text-[12px] lg:inline-flex',
            pinned ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground'
          )}
        >
          <PenLine className="h-3 w-3" /> {pinned ? 'On the canvas' : 'Show on canvas'}
        </button>
      )}
    </div>
  )
}

/** Text written in, a few characters at a time, ending on whole words. Screen readers get it whole. */
function TypeText({ text, play, delay, onTick, className }: { text: string; play: boolean; delay: number; onTick: () => void; className?: string }) {
  const [shown, setShown] = useState(play ? 0 : text.length)
  const n = play ? shown : text.length
  useEffect(() => {
    if (!play) return
    let id: ReturnType<typeof setInterval> | undefined
    const start = setTimeout(() => {
      const began = performance.now()
      id = setInterval(() => {
        const target = Math.min(text.length, Math.round(((performance.now() - began) / 1000) * CPS))
        // Stop at the end of a word, so half-words never flash on screen.
        const cut = target >= text.length ? text.length : Math.max(0, text.lastIndexOf(' ', target))
        setShown((v) => Math.max(v, cut))
        onTick()
        if (target >= text.length) clearInterval(id)
      }, 40)
    }, delay * 1000)
    return () => {
      clearTimeout(start)
      clearInterval(id)
    }
  }, [play, text, delay, onTick])
  const typing = n < text.length
  return (
    <p className={cn('whitespace-pre-wrap break-words text-[15px] leading-relaxed', className, n === 0 && 'hidden')}>
      <span aria-hidden={typing}>{text.slice(0, n)}</span>
      {typing && (
        <>
          <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-primary" aria-hidden />
          <span className="sr-only">{text}</span>
        </>
      )}
    </p>
  )
}
