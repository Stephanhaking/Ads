'use client'

// Self-study: a personal learning space with a tutor that teaches by conversation,
// draws on a canvas, keeps a knowledge map of what the member really knows,
// and turns each stage into a project that other members verify.
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUp, BookOpen, Clock, PenLine, Sparkles, Trash2, RotateCcw, Check } from 'lucide-react'
import type { LearnTopic } from '@/backend/learn-api'
import { LEARN_LIMITS, LEVELS, type Canvas } from '@/backend/learn'
import { useStore, useSnapshot } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button, Empty, Field, Meter, PageTitle, Section, Tag, inputClass } from './kit'
import { CanvasView } from './canvas'

export function LearnScreen() {
  const s = useSnapshot()
  const [openId, setOpenId] = useState<string | null>(null)
  const topic = s.learn.topics.find((t) => t.id === openId)
  if (topic) return <TopicView topic={topic} onBack={() => setOpenId(null)} />
  return <LearnHome open={(id) => { setOpenId(id); window.scrollTo({ top: 0 }) }} />
}

// ── The learning space ───────────────────────────────────────────────

function LearnHome({ open }: { open: (id: string) => void }) {
  const s = useSnapshot()
  const act = useStore((st) => st.act)
  const busy = useStore((st) => st.busy)
  const { topics, courses, tutorMode } = s.learn
  const due = topics.reduce((n, t) => n + t.due, 0)

  const start = async (body: object) => {
    const before = new Set(topics.map((t) => t.id))
    if (await act('POST', 'learn/topics', body)) {
      const created = useStore.getState().snapshot?.learn.topics.find((t) => !before.has(t.id))
      if (created) open(created.id)
    }
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <PageTitle eyebrow="Learn" title="Learn anything. Prove it.">
        A tutor that asks before it explains, draws what it means and remembers what you know. Experts are made by projects other members check, not by
        finishing videos.
      </PageTitle>

      <Section title="Your learning space" aside={due > 0 ? <span className="num text-pending">{due} to review</span> : <span className="num">{topics.length}/{LEARN_LIMITS.maxTopics}</span>}>
        {topics.length === 0 ? (
          <Empty>Nothing here yet. Start a course below{tutorMode === 'ai' ? ' or ask the tutor for any subject' : ''}.</Empty>
        ) : (
          <ul>
            {topics.map((t) => (
              <li key={t.id}>
                <button onClick={() => open(t.id)} className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-b border-border py-3.5 text-left">
                  <span className="min-w-0">
                    <span className="block truncate text-[16px] font-semibold group-hover:underline">{t.title}</span>
                    <span className="num mt-0.5 flex flex-wrap items-center gap-x-3 text-[11.5px] text-muted-foreground">
                      <span>
                        {t.mastered}/{t.conceptsTotal} mastered
                      </span>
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

      {tutorMode === 'ai' ? (
        <NewSubject busy={busy} full={topics.length >= LEARN_LIMITS.maxTopics} start={start} />
      ) : (
        <Section title="Learn any subject">
          <p className="max-w-[60ch] text-[14px] leading-relaxed text-muted-foreground">
            With the AI tutor on, you name any subject (guitar, Python, accounting, a language) and it writes a roadmap from where you are to expert, then teaches it
            with you. It is off on this server, so the built-in course below runs with a tutor written by hand. It teaches the same way.
          </p>
        </Section>
      )}

      <Section title="Courses">
        <ul className="grid gap-3 sm:grid-cols-2">
          {courses.map((c) => (
            <li key={c.id} className="flex flex-col rounded-md border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" strokeWidth={1.8} />
                <Tag>{c.focus}</Tag>
                <span className="num ml-auto text-[11.5px] text-muted-foreground">{c.concepts} ideas</span>
              </div>
              <h3 className="mt-2.5 text-[17px] font-semibold">{c.title}</h3>
              <p className="mt-1 flex-1 text-[13.5px] leading-relaxed text-muted-foreground">{c.blurb}</p>
              <div className="mt-3">
                {c.started ? (
                  <Button size="sm" variant="secondary" onClick={() => open(topics.find((t) => t.courseId === c.id)!.id)}>
                    Continue
                  </Button>
                ) : (
                  <Button size="sm" disabled={busy || topics.length >= LEARN_LIMITS.maxTopics} onClick={() => start({ courseId: c.id })}>
                    Start course
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How it works">
        <ol className="grid gap-4 text-[14px] leading-relaxed sm:grid-cols-3">
          {[
            ['Try first', 'Every idea starts with a question. A wrong first try only tells the tutor where to begin.'],
            ['Say it back', 'A right answer is not enough: you explain it in your own words before it counts as mastered.'],
            ['Keep it', 'What you learn fades. The map shows what is fading and the tutor reviews it before anything new.'],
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

function NewSubject({ busy, full, start }: { busy: boolean; full: boolean; start: (b: object) => Promise<void> }) {
  const [subject, setSubject] = useState('')
  const [goal, setGoal] = useState('')
  const [background, setBackground] = useState('')
  const [working, setWorking] = useState(false)
  return (
    <Section title="Learn any subject">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          setWorking(true)
          await start({ subject, goal, background })
          setWorking(false)
        }}
      >
        <Field id="learn-subject" label="What do you want to learn?">
          <input id="learn-subject" className={cn(inputClass, 'h-11')} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} placeholder="Guitar, Python, accounting, Spanish…" />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="learn-goal" label="Where do you want to get?">
            <input id="learn-goal" className={cn(inputClass, 'h-10')} value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={500} placeholder="Play with a band in a year" />
          </Field>
          <Field id="learn-bg" label="What do you already know?">
            <input id="learn-bg" className={cn(inputClass, 'h-10')} value={background} onChange={(e) => setBackground(e.target.value)} maxLength={500} placeholder="I know three chords" />
          </Field>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={busy || full || subject.trim().length < 2}>
            <Sparkles className="h-4 w-4" />
            {working ? 'Writing your roadmap…' : 'Make my roadmap'}
          </Button>
          {full && <span className="text-[12.5px] text-muted-foreground">You have {LEARN_LIMITS.maxTopics} topics. Delete one to start another.</span>}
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
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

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
                  <div className="min-w-0 max-w-[92%]">
                    <div className="label mb-1 text-primary">Tutor</div>
                    <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{m.text}</p>
                    {m.canvas && (
                      <>
                        <CanvasView canvas={m.canvas} className="mt-3 lg:hidden" />
                        <button
                          onClick={() => setPinned(m.id)}
                          className={cn(
                            'mt-2 hidden items-center gap-1.5 rounded-[4px] border px-2 py-1 text-[12px] lg:inline-flex',
                            shownId === m.id ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground'
                          )}
                        >
                          <PenLine className="h-3 w-3" /> {shownId === m.id ? 'On the canvas' : 'Show on canvas'}
                        </button>
                      </>
                    )}
                  </div>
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
              {(t.engine === 'builtin' ? ['Hint', 'Show answer'] : ['Explain it differently', 'Give me an example', 'Quiz me']).map((q) => (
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
            {shown ? <CanvasView canvas={shown} /> : <Empty>The tutor draws here when a picture helps.</Empty>}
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
              <Project topic={t} stage={i} ready={done === st.concepts.length} />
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
          {status === 'none' && !ready && <Tag>After the stage</Tag>}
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
