'use client'

// The live tutor: a sphere in the middle that speaks, and a board under it that draws what is being
// said, sentence by sentence. The member answers by voice (or types). Voice runs in the browser:
// speech synthesis to speak, speech recognition to listen. Where there is no voice, captions
// carry the lesson on a reading timer, so nothing depends on audio.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, Keyboard, MessagesSquare, Mic, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react'
import type { Canvas } from '@/backend/learn'
import type { LearnTopic } from '@/backend/learn-api'
import { LEARN_LIMITS } from '@/backend/learn'
import { useStore, useSnapshot } from '@/lib/store'
import { cn } from '@/lib/utils'
import { CanvasView } from './canvas'

type Message = LearnTopic['messages'][number]
export type OrbState = 'idle' | 'speaking' | 'listening' | 'thinking'

// ── Turning a tutor message into a spoken script ─────────────────────

type Segment = { text: string; say: string }
type Script = { segments: Segment[]; /** The closing paragraph (the question), shown whole when it is the member's turn. */ question: string; canvas: Canvas | null; /** Blocks visible once segment i starts. */ reveal: number[]; lang: 'pt' | 'en' }

const PT = /\b(não|você|voce|para|uma|isso|está|então|porque|também|são|muito|como|quando)\b/gi
const EN = /\b(the|and|you|that|this|with|what|when|your|is|are|how)\b/gi
export const guessLang = (text: string): 'pt' | 'en' => ((text.match(PT)?.length ?? 0) > (text.match(EN)?.length ?? 0) ? 'pt' : 'en')

/** Text as it should be read aloud: symbols in words, no quote marks. */
function speakable(text: string, lang: 'pt' | 'en') {
  const w = lang === 'pt' ? { div: ' a dividir por ', times: ' vezes ', check: 'Pergunta:' } : { div: ' divided by ', times: ' times ', check: 'Question:' }
  return text
    .replace(/^Check:/, w.check)
    .replace(/÷/g, w.div)
    .replace(/×/g, w.times)
    .replace(/[“”"«»]/g, '')
    .replace(/→/g, ', ')
    .replace(/·/g, ', ')
    .replace(/−/g, '-')
    .replace(/–/g, ', ')
}

/** Sentences, kept whole across decimals ("0.045") and abbreviations at line ends. */
function sentences(paragraph: string): string[] {
  return paragraph
    .split(/(?<=[.!?…:])\s+(?=[A-ZÀ-Ý0-9“"(¿¡])/)
    .map((x) => x.trim())
    .filter(Boolean)
}

export function buildScript(m: Message): Script {
  const lang = guessLang(m.text)
  const paras = m.text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)
  const segs: { text: string; para: number }[] = paras.flatMap((p, i) => sentences(p).map((text) => ({ text, para: i })))
  const segments = segs.map((s) => ({ text: s.text, say: speakable(s.text, lang) }))
  const blocks = m.canvas?.blocks.length ?? 0
  if (!m.canvas || !blocks) return { segments, question: paras.at(-1) ?? '', canvas: null, reveal: segments.map(() => 0), lang }
  // The drawing follows the teaching part: the last half of the paragraphs before the closing
  // question. Each block appears on its own sentence, spread across that part.
  const body = paras.length > 1 ? paras.length - 1 : paras.length
  const firstPara = Math.floor(body / 2)
  const from = Math.max(0, segs.findIndex((s) => s.para === firstPara))
  const lastBodySeg = Math.max(from, segs.findLastIndex((s) => s.para < body))
  const span = lastBodySeg - from + 1
  const reveal = segs.map((_, i) => {
    if (i < from) return 0
    if (i > lastBodySeg) return blocks
    // At least the first block when the teaching starts, all of them by its last sentence.
    return Math.min(blocks, Math.max(1, Math.ceil(((i - from + 1) / span) * blocks)))
  })
  return { segments, question: paras.at(-1) ?? '', canvas: m.canvas, reveal, lang }
}

// ── Voice ────────────────────────────────────────────────────────────

/** Seconds a caption stays when there is no voice: about the time to read it. */
const readSeconds = (text: string, rate: number) => Math.max(1.4, text.split(/\s+/).length / 2.7 / rate)

function pickVoice(lang: 'pt' | 'en'): SpeechSynthesisVoice | null {
  const voices = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices() : []
  const want = lang === 'pt' ? ['pt-PT', 'pt-MZ', 'pt-BR', 'pt'] : ['en-GB', 'en-US', 'en']
  for (const w of want) {
    const local = voices.find((v) => v.lang.startsWith(w) && v.localService)
    const any = voices.find((v) => v.lang.startsWith(w))
    if (local ?? any) return local ?? any ?? null
  }
  return null
}

type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

function recognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

// ── The live screen ──────────────────────────────────────────────────

export function LiveTutor({
  topic: t,
  shouldPlay,
  markPlayed,
  onChat,
}: {
  topic: LearnTopic
  /** True for a new tutor message that has not been played yet. */
  shouldPlay: (id: number) => boolean
  markPlayed: (id: number) => void
  onChat: () => void
}) {
  const s = useSnapshot()
  const act = useStore((st) => st.act)
  const reduced = useReducedMotion()

  const [orb, setOrb] = useState<OrbState>('idle')
  const [caption, setCaption] = useState<string>('')
  const [heard, setHeard] = useState('')
  const [board, setBoard] = useState<{ canvas: Canvas; step: number; key: number } | null>(null)
  const [muted, setMuted] = useState(false)
  const [rate, setRate] = useState(1)
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [voiceNote, setVoiceNote] = useState<string | null>(null)
  const level = useRef(0)
  const token = useRef(0)
  const silent = useRef(false)
  const rec = useRef<SpeechRecognitionLike | null>(null)
  const micStream = useRef<{ stop: () => void } | null>(null)
  const handsFree = useRef(false)
  const restored = useRef(false)
  const [orbSize] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 150 : 190))
  const canListen = recognitionCtor() !== null
  const left = s.learn.messagesPerDay - s.learn.messagesToday
  const lastTutor = [...t.messages].reverse().find((m) => m.role === 'tutor')

  // ── Speaking ──

  const stopSpeaking = useCallback(() => {
    token.current++
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  }, [])

  /** Says one sentence; resolves when it is done (or after a reading pause when there is no voice). */
  const say = useCallback(
    (seg: Segment, lang: 'pt' | 'en', mine: number) =>
      new Promise<void>((resolve) => {
        const wait = (sec: number) => {
          // Without a voice the sphere still moves with the words, so it reads as speaking.
          const words = seg.text.split(/\s+/).length
          const beat = setInterval(() => (level.current = 0.55 + Math.random() * 0.45), Math.max(160, (sec * 1000) / words))
          setTimeout(() => {
            clearInterval(beat)
            resolve()
          }, sec * 1000)
        }
        if (muted || silent.current || typeof speechSynthesis === 'undefined') return wait(readSeconds(seg.text, rate))
        const u = new SpeechSynthesisUtterance(seg.say)
        const voice = pickVoice(lang)
        if (voice) u.voice = voice
        u.lang = voice?.lang ?? (lang === 'pt' ? 'pt-PT' : 'en-US')
        u.rate = rate
        let started = false
        let done = false
        const finish = () => {
          if (done) return
          done = true
          resolve()
        }
        u.onstart = () => (started = true)
        u.onboundary = () => (level.current = 1)
        u.onend = finish
        u.onerror = (e) => {
          if (token.current !== mine || e.error === 'interrupted' || e.error === 'canceled') return finish()
          // No usable voice on this device: carry on with captions.
          silent.current = true
          setVoiceNote('No voice on this device, so the lesson runs on captions. You can still answer by typing.')
          if (!done) {
            done = true
            wait(readSeconds(seg.text, rate))
          }
        }
        speechSynthesis.speak(u)
        // Some browsers never start (blocked or no voices): fall back after a moment.
        setTimeout(() => {
          if (!started && !done) {
            speechSynthesis.cancel()
            silent.current = true
            done = true
            wait(readSeconds(seg.text, rate))
          }
        }, 2500)
      }),
    [muted, rate]
  )

  const listenRef = useRef<() => void>(() => undefined)

  const play = useCallback(
    async (m: Message, opts: { onlyLast?: boolean } = {}) => {
      stopSpeaking()
      const mine = ++token.current
      const script = buildScript(m)
      const start = opts.onlyLast ? script.segments.length - 1 : 0
      if (script.canvas) setBoard({ canvas: script.canvas, step: opts.onlyLast ? script.canvas.blocks.length : 0, key: m.id })
      setOrb('speaking')
      for (let i = start; i < script.segments.length; i++) {
        if (token.current !== mine) return
        setCaption(script.segments[i].text)
        if (script.canvas) {
          const step = script.reveal[i]
          setBoard((b) => (b && b.key === m.id ? { ...b, step: Math.max(b.step, step) } : b))
        }
        await say(script.segments[i], script.lang, mine)
      }
      if (token.current !== mine) return
      if (script.canvas) setBoard((b) => (b && b.key === m.id ? { ...b, step: script.canvas!.blocks.length } : b))
      setCaption(script.question)
      setOrb('idle')
      // Answering by voice once turns on hands-free: the tutor listens as soon as it has asked.
      if (handsFree.current) listenRef.current()
    },
    [say, stopSpeaking]
  )

  // A new tutor message plays as soon as it arrives.
  useEffect(() => {
    if (!lastTutor) return
    if (shouldPlay(lastTutor.id)) {
      markPlayed(lastTutor.id)
      void Promise.resolve().then(() => play(lastTutor))
    } else if (!restored.current) {
      restored.current = true
      // Coming back: show where the lesson stopped, without speaking over the member.
      const script = buildScript(lastTutor)
      void Promise.resolve().then(() => {
        setCaption(script.question)
        const withCanvas = [...t.messages].reverse().find((x) => x.role === 'tutor' && x.canvas)
        if (withCanvas?.canvas) setBoard({ canvas: withCanvas.canvas, step: withCanvas.canvas.blocks.length, key: withCanvas.id })
      })
    }
  }, [lastTutor, shouldPlay, markPlayed, play, t.messages])

  // Stop talking and listening when leaving the screen.
  useEffect(() => {
    window.scrollTo({ top: 0 })
    return () => {
      token.current++
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
      rec.current?.abort()
      micStream.current?.stop()
    }
  }, [])

  // ── Sending ──

  const send = useCallback(
    async (msg: string) => {
      const body = msg.trim()
      if (!body) return
      stopSpeaking()
      setHeard('')
      setText('')
      setOrb('thinking')
      setCaption('')
      const ok = await act('POST', `learn/topics/${t.id}/messages`, { text: body })
      if (!ok) {
        setOrb('idle')
        setText(body)
      }
    },
    [act, stopSpeaking, t.id]
  )

  // ── Listening ──

  const startMicLevel = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const an = ctx.createAnalyser()
      an.fftSize = 512
      ctx.createMediaStreamSource(stream).connect(an)
      const data = new Uint8Array(an.fftSize)
      let on = true
      const tick = () => {
        if (!on) return
        an.getByteTimeDomainData(data)
        let sum = 0
        for (const v of data) sum += ((v - 128) / 128) ** 2
        level.current = Math.max(level.current, Math.min(1, Math.sqrt(sum / data.length) * 5))
        requestAnimationFrame(tick)
      }
      tick()
      micStream.current = {
        stop: () => {
          on = false
          stream.getTracks().forEach((tr) => tr.stop())
          void ctx.close()
        },
      }
    } catch {
      // The sphere just breathes without the level; recognition still works.
    }
  }, [])

  const listen = useCallback(() => {
    const Ctor = recognitionCtor()
    if (!Ctor) {
      setTyping(true)
      return
    }
    stopSpeaking()
    rec.current?.abort()
    const r = new Ctor()
    r.lang = navigator.language || 'en-US'
    r.interimResults = true
    r.continuous = false
    let finalText = ''
    r.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) finalText += res[0].transcript
        else interim += res[0].transcript
      }
      setHeard((finalText + ' ' + interim).trim())
    }
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        handsFree.current = false
        setVoiceNote('Microphone blocked. Allow it in the browser to answer by voice, or type your answer.')
        setTyping(true)
      }
    }
    r.onend = () => {
      micStream.current?.stop()
      micStream.current = null
      rec.current = null
      if (finalText.trim()) void send(finalText)
      else setOrb((o) => (o === 'listening' ? 'idle' : o))
    }
    rec.current = r
    handsFree.current = true
    setHeard('')
    setOrb('listening')
    r.start()
    void startMicLevel()
  }, [send, startMicLevel, stopSpeaking])

  useEffect(() => {
    listenRef.current = listen
  }, [listen])

  const stopListening = () => {
    handsFree.current = false
    rec.current?.stop()
  }

  // ── Layout ──

  const busy = orb === 'thinking'
  const status =
    orb === 'speaking' ? 'Speaking' : orb === 'listening' ? 'Listening…' : orb === 'thinking' ? 'Thinking…' : canListen ? 'Your turn: tap the mic and answer' : 'Your turn: type your answer'

  return (
    <div className="relative flex flex-col items-center">
      <div className="flex w-full items-center justify-between gap-3">
        <span className="num whitespace-nowrap text-[11.5px] text-muted-foreground">
          {t.mastered}/{t.conceptsTotal} mastered · {t.level}
        </span>
        <div className="flex items-center gap-1">
          <IconButton label={muted ? 'Turn the voice on' : 'Captions only'} onClick={() => setMuted((v) => !v)}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </IconButton>
          <button
            onClick={() => setRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.85 : 1))}
            className="num h-8 rounded-md px-2 text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Voice speed"
          >
            {rate}×
          </button>
          <button onClick={onChat} aria-label="Chat & map" title="Chat & map" className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12.5px] text-muted-foreground hover:bg-muted hover:text-foreground">
            <MessagesSquare className="h-4 w-4" /> <span className="hidden sm:inline">Chat & map</span>
          </button>
        </div>
      </div>

      {/* The sphere */}
      <div className="mt-2 flex flex-col items-center">
        <Orb state={orb} level={level} reduced={!!reduced} size={orbSize} />
        <div className="num -mt-2 text-[11px] uppercase tracking-[0.12em] text-muted-foreground" aria-live="polite">
          {status}
        </div>
      </div>

      {/* Captions */}
      <div className="mt-3 min-h-[84px] w-full max-w-[640px] text-center" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={orb === 'listening' ? 'heard' : caption}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={cn('text-[18px] leading-snug sm:text-[20px]', orb === 'listening' && 'text-verified')}
          >
            {orb === 'listening' ? heard || '…' : caption}
          </motion.p>
        </AnimatePresence>
      </div>
      {voiceNote && <p className="mt-1 max-w-[560px] text-center text-[12px] text-muted-foreground">{voiceNote}</p>}

      {/* The board */}
      <div className="mt-5 w-full max-w-[820px]">
        {board ? (
          <CanvasView key={board.key} canvas={board.canvas} step={board.step} className="min-h-[220px] shadow-[0_1px_0_var(--border)]" />
        ) : (
          <div className="flex min-h-[180px] items-center justify-center rounded-md border border-dashed border-border text-[13px] text-muted-foreground">
            The board: the tutor draws here while it explains.
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="sticky bottom-[76px] z-10 mt-6 w-full max-w-[640px] bg-background/95 pb-3 pt-3 backdrop-blur lg:bottom-0">
        <div className="mb-2.5 flex flex-wrap justify-center gap-1.5">
          {(t.engine === 'builtin' ? ['Hint', 'Show answer'] : ['Explain it differently', 'Give me an example', 'Test me']).map((q) => (
            <button
              key={q}
              disabled={busy}
              onClick={() => send(q)}
              className="rounded-full border border-border px-2.5 py-1 text-[12px] text-muted-foreground hover:border-foreground/40 hover:text-foreground"
            >
              {q}
            </button>
          ))}
          {lastTutor && (
            <button
              disabled={busy}
              onClick={() => play(lastTutor)}
              className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[12px] text-muted-foreground hover:border-foreground/40 hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" /> Repeat
            </button>
          )}
        </div>
        <div className="flex items-center justify-center gap-3">
          <IconButton label={typing ? 'Hide keyboard' : 'Type instead'} onClick={() => setTyping((v) => !v)}>
            <Keyboard className="h-4 w-4" />
          </IconButton>
          {orb === 'listening' ? (
            <button onClick={stopListening} aria-label="Stop listening" className="flex h-14 w-14 items-center justify-center rounded-full bg-verified text-white shadow-[0_0_0_6px_color-mix(in_oklab,var(--verified)_20%,transparent)]">
              <Square className="h-5 w-5" fill="currentColor" />
            </button>
          ) : (
            <button
              onClick={listen}
              disabled={busy || left <= 0}
              aria-label={canListen ? 'Answer by voice' : 'Voice answers are not available in this browser'}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-45"
            >
              <Mic className="h-6 w-6" />
            </button>
          )}
          <IconButton label="Stop the voice" onClick={() => { stopSpeaking(); setOrb((o) => (o === 'speaking' ? 'idle' : o)) }}>
            <Square className="h-3.5 w-3.5" />
          </IconButton>
        </div>
        {typing && (
          <form
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void send(text)
            }}
          >
            <input
              aria-label="Your answer or question"
              autoFocus
              className="h-11 w-full rounded-md border border-border bg-card px-3 text-[15px] outline-none focus:border-primary"
              value={text}
              maxLength={LEARN_LIMITS.messageChars}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your answer"
            />
            <button type="submit" aria-label="Send" disabled={busy || !text.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground disabled:opacity-45">
              <ArrowUp className="h-5 w-5" />
            </button>
          </form>
        )}
        {!canListen && !typing && <p className="mt-2 text-center text-[12px] text-muted-foreground">This browser cannot listen. Tap the keyboard to type your answers.</p>}
      </div>
    </div>
  )
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
      {children}
    </button>
  )
}

// ── The sphere ───────────────────────────────────────────────────────

/**
 * A soft sphere drawn on a canvas. It breathes when idle, ripples with each spoken word, follows
 * the microphone level while listening and turns slowly while thinking. Colours come from the theme.
 */
export function Orb({ state, level, reduced, size = 190 }: { state: OrbState; level: React.RefObject<number>; reduced: boolean; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = size * dpr
    c.height = size * dpr
    ctx.scale(dpr, dpr)
    const css = getComputedStyle(document.documentElement)
    const color = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
    const primary = color('--primary', '#2343db')
    const verified = color('--verified', '#16703f')
    let energy = 0
    let raf = 0
    const t0 = performance.now()

    const draw = (now: number) => {
      const t = (now - t0) / 1000
      const st = stateRef.current
      // Smooth towards the latest level; spoken words and the microphone push it up.
      energy += ((level.current ?? 0) - energy) * 0.25
      if (level.current) level.current *= st === 'listening' ? 0.8 : 0.9
      const base = size * 0.3
      const amp =
        reduced ? 0 : st === 'speaking' ? 0.035 + energy * 0.11 : st === 'listening' ? 0.03 + energy * 0.14 : st === 'thinking' ? 0.025 : 0.018
      const speed = st === 'thinking' ? 2.2 : st === 'speaking' ? 1.6 : 0.8
      const breathe = reduced ? 1 : 1 + Math.sin(t * (st === 'thinking' ? 2.4 : 1.2)) * (st === 'idle' ? 0.025 : 0.012)
      const tint = st === 'listening' ? verified : primary

      ctx.clearRect(0, 0, size, size)
      const cx = size / 2
      const cy = size / 2

      // Glow
      const glow = ctx.createRadialGradient(cx, cy, base * 0.6, cx, cy, size / 2)
      glow.addColorStop(0, withAlpha(tint, 0.22 + energy * 0.18))
      glow.addColorStop(1, withAlpha(tint, 0))
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, size, size)

      // Body: a circle whose edge moves with layered waves.
      ctx.beginPath()
      const n = 120
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2
        const wave =
          Math.sin(a * 3 + t * speed) * 0.5 + Math.sin(a * 5 - t * speed * 1.3) * 0.3 + Math.sin(a * 2 + t * speed * 0.7 + 1.3) * 0.2
        const r = base * breathe * (1 + amp * wave)
        const x = cx + Math.cos(a) * r
        const y = cy + Math.sin(a) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      const rot = st === 'thinking' ? t * 1.5 : t * 0.3
      const body = ctx.createRadialGradient(cx + Math.cos(rot) * base * 0.35, cy - base * 0.35 + Math.sin(rot) * base * 0.15, base * 0.1, cx, cy, base * 1.15)
      body.addColorStop(0, withAlpha('#ffffff', 0.9))
      body.addColorStop(0.25, withAlpha(tint, 0.75))
      body.addColorStop(1, tint)
      ctx.fillStyle = body
      ctx.fill()

      // A thin ring while listening, so it reads as "your turn".
      if (st === 'listening') {
        ctx.beginPath()
        ctx.arc(cx, cy, base * (1.22 + energy * 0.15), 0, Math.PI * 2)
        ctx.strokeStyle = withAlpha(tint, 0.35)
        ctx.lineWidth = 2
        ctx.stroke()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size, level, reduced])

  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden />
}

/** "#2343db" or "rgb(...)" with an alpha. */
function withAlpha(c: string, a: number) {
  const hex = c.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = parseInt(hex[1], 16)
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
  }
  const rgb = c.match(/rgba?\(([^)]+)\)/)
  if (rgb) {
    const [r, g, b] = rgb[1].split(',').map((x) => x.trim())
    return `rgba(${r}, ${g}, ${b}, ${a})`
  }
  return c
}
