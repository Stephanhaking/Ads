// Request errors and input validation shared by the API modules.

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

// ── Input helpers ────────────────────────────────────────────────────

export function field(body: unknown, key: string): unknown {
  return body && typeof body === 'object' ? (body as Record<string, unknown>)[key] : undefined
}

export function str(body: unknown, key: string, min: number, max: number, label = key): string {
  const v = field(body, key)
  if (typeof v !== 'string') throw new HttpError(400, `${label} is required.`)
  const t = v.trim()
  if (t.length < min) throw new HttpError(400, `${label} must be at least ${min} characters.`)
  if (t.length > max) throw new HttpError(400, `${label} must be at most ${max} characters.`)
  return t
}

export function int(body: unknown, key: string, min: number, max: number): number {
  const v = field(body, key)
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
    throw new HttpError(400, `${key} must be a whole number from ${min} to ${max}.`)
  }
  return v
}

export function oneOf<T extends string>(body: unknown, key: string, options: readonly T[]): T {
  const v = field(body, key)
  if (typeof v !== 'string' || !options.includes(v as T)) throw new HttpError(400, `${key} is not valid.`)
  return v as T
}

export function optionalUrl(body: unknown, key: string): string | null {
  const v = field(body, key)
  if (v === undefined || v === null || v === '') return null
  if (typeof v !== 'string' || v.length > 300) throw new HttpError(400, 'Link is not valid.')
  try {
    const u = new URL(v.trim())
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error()
    return u.toString()
  } catch {
    throw new HttpError(400, 'Link must start with https://')
  }
}
