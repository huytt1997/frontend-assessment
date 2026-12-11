import { z } from 'zod'

// Runtime trust boundary (data-integrity §1): import.meta.env is validated before use.
// Every VITE_* value ships to the browser (security §3, D5), so none may be a secret.

export const DEFAULT_API_BASE_URL = 'http://localhost:8000'
export const DEFAULT_API_TIMEOUT_MS = 10000
export const DEFAULT_APP_NAME = 'Phiro Furniture Catalog'

export type AppEnv = {
  apiBaseUrl: string
  apiTimeoutMs: number
  appName: string
}

export type ParseEnvResult =
  { ok: true; env: AppEnv } | { ok: false; issues: string[] }

export class EnvConfigError extends Error {
  readonly issues: string[]

  constructor(issues: string[]) {
    super(`Invalid environment configuration: ${issues.join('; ')}`)
    this.name = 'EnvConfigError'
    this.issues = issues
  }
}

const WHOLE_NUMBER_PATTERN = /^\d+$/
const PATH_PREFIX = '/'
const PROTOCOL_RELATIVE_PREFIX = '//'

// Accepts an absolute http(s) URL or a same-origin path. Protocol-relative
// `//host` is rejected because it silently switches origin.
function isApiBaseUrl(value: string): boolean {
  if (value.startsWith(PROTOCOL_RELATIVE_PREFIX)) return false
  if (value.startsWith(PATH_PREFIX)) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

const envSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .refine(isApiBaseUrl, {
      error: 'must be an http(s) URL or a path starting with /',
    })
    .default(DEFAULT_API_BASE_URL),
  VITE_API_TIMEOUT_MS: z
    .string()
    .regex(WHOLE_NUMBER_PATTERN, {
      error: 'must be a whole number of milliseconds',
    })
    .transform((milliseconds) => Number(milliseconds))
    .refine((milliseconds) => milliseconds > 0, {
      error: 'must be a positive whole number of milliseconds',
    })
    .default(DEFAULT_API_TIMEOUT_MS),
  VITE_APP_NAME: z
    .string()
    .trim()
    .min(1, { error: 'must not be empty' })
    .default(DEFAULT_APP_NAME),
})

// Issues name the variable and the rule only, never the submitted value.
export function parseEnv(raw: Record<string, unknown>): ParseEnvResult {
  const result = envSchema.safeParse(raw)
  if (!result.success) {
    return {
      ok: false,
      issues: result.error.issues.map(
        (issue) => `${String(issue.path[0])} ${issue.message}`,
      ),
    }
  }
  const data = result.data
  return {
    ok: true,
    env: {
      apiBaseUrl: data.VITE_API_BASE_URL,
      apiTimeoutMs: data.VITE_API_TIMEOUT_MS,
      appName: data.VITE_APP_NAME,
    },
  }
}

let cachedEnv: AppEnv | undefined

// Parses import.meta.env on first use, not at import time, so the app can render
// a configuration error instead of crashing while modules load.
export function getEnv(): AppEnv {
  if (cachedEnv === undefined) {
    const result = parseEnv(import.meta.env)
    if (!result.ok) throw new EnvConfigError(result.issues)
    cachedEnv = result.env
  }
  return cachedEnv
}
