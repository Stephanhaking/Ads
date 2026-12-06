'use client'

import { useState } from 'react'
import { AREA_HINT, FOCUS_AREAS, MAX_AREAS, type FocusArea } from '@/data/areas'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Wordmark } from './brand'
import { Curve } from './curve'
import { Button, Field, inputClass } from './kit'

const STEPS = [
  ['Say it', 'Pick a weekly challenge and put something at stake if you slip.'],
  ['Do it', 'Check in every day. Lock the app when you need to disappear and work.'],
  ['Prove it', 'Show the result. Two other members check it before it counts in full.'],
]

export function AuthScreen() {
  const signup = useStore((s) => s.signup)
  const login = useStore((s) => s.login)
  const [mode, setMode] = useState<'signup' | 'login'>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [areas, setAreas] = useState<FocusArea[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(mode === 'signup' ? await signup({ name, email, password, areas }) : await login({ email, password }))
    setPending(false)
  }

  return (
    <main className="mx-auto grid min-h-[100dvh] max-w-[1080px] gap-x-16 gap-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
      <section className="lg:row-span-2">
        <Wordmark className="text-[26px] sm:text-[30px]" />
        <h1 className="mt-8 max-w-[14ch] text-[38px] font-bold leading-[1.02] tracking-[-0.035em] sm:mt-10 sm:text-[58px]">
          Most people stop. Keep a record of not stopping.
        </h1>
        <div className="hidden lg:block">
          <Steps />
        </div>
      </section>
      <section className="rounded-xl border border-border bg-card p-5 sm:p-8">
        <div className="flex gap-1 rounded-md bg-muted p-1" role="tablist">
          {(['signup', 'login'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m)
                setError(null)
              }}
              className={cn('flex-1 rounded-[5px] py-2 text-[14px] font-semibold transition-colors', mode === m ? 'bg-card text-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              {m === 'signup' ? 'Create account' : 'Log in'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <Field id="name" label="Name">
              <input id="name" className={cn(inputClass, 'h-11')} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoComplete="name" />
            </Field>
          )}
          <Field id="email" label="Email">
            <input id="email" type="email" className={cn(inputClass, 'h-11')} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </Field>
          <Field id="password" label="Password" hint={mode === 'signup' ? 'At least 8 characters.' : undefined}>
            <input
              id="password"
              type="password"
              className={cn(inputClass, 'h-11')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </Field>
          {mode === 'signup' && (
            <AreaPicker value={areas} onChange={setAreas} />
          )}
          {error && (
            <p role="alert" className="text-[13px] text-stake">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={pending || (mode === 'signup' && areas.length === 0)}>
            {pending ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Log in'}
          </Button>
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            No ads, no infinite feed. Money you put at stake goes 100% to the cause you choose; we never keep it.
          </p>
        </form>
      </section>

      <section className="lg:hidden">
        <Steps />
      </section>
    </main>
  )
}

function Steps() {
  return (
    <>
      <Curve tier={6} className="mt-8 max-w-[520px]" />
      <ol className="mt-8 space-y-4">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[28px_1fr] gap-3">
            <span className="num pt-0.5 text-[13px] text-primary">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <div className="text-[16px] font-semibold">{t}</div>
              <div className="text-[14px] leading-relaxed text-muted-foreground">{d}</div>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

/** Pick 1 to MAX_AREAS areas. The order they are picked in is kept: the first is the main one. */
export function AreaPicker({ value, onChange }: { value: FocusArea[]; onChange: (v: FocusArea[]) => void }) {
  const full = value.length >= MAX_AREAS
  return (
    <fieldset>
      <legend className="text-[13px] font-medium">What do you want to grow in?</legend>
      <p className="mt-0.5 text-[12px] text-muted-foreground">
        Pick up to {MAX_AREAS}. The first one is your main area; you can change them later.
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {FOCUS_AREAS.map((f) => {
          const i = value.indexOf(f)
          const on = i !== -1
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              disabled={!on && full}
              onClick={() => onChange(on ? value.filter((x) => x !== f) : [...value, f])}
              className={cn(
                'relative rounded-md border px-3 py-2 text-left transition-colors disabled:opacity-45',
                on ? 'border-primary bg-primary/8 text-foreground' : 'border-border hover:border-foreground/40'
              )}
            >
              {on && (
                <span className="num absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                  {i + 1}
                </span>
              )}
              <div className="text-[14px] font-semibold">{f}</div>
              <div className="text-[11.5px] leading-snug text-muted-foreground">{AREA_HINT[f]}</div>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
