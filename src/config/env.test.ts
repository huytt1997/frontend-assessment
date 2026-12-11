import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseEnv } from './env'

const DEFAULT_ENV = {
  apiBaseUrl: 'http://localhost:8000',
  apiTimeoutMs: 10000,
  appName: 'Phiro Furniture Catalog',
}

describe('parseEnv', () => {
  it('applies defaults', () => {
    expect(parseEnv({})).toEqual({ ok: true, env: DEFAULT_ENV })
  })

  it('defaults to the local Phiro backend', () => {
    const result = parseEnv({})

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.env.apiBaseUrl).toBe('http://localhost:8000')
    expect(result.env.appName).toBe('Phiro Furniture Catalog')
  })

  it('parses overrides', () => {
    expect(
      parseEnv({
        VITE_API_BASE_URL: 'https://api.example.com/v1',
        VITE_API_TIMEOUT_MS: '5000',
        VITE_APP_NAME: 'Demo App',
      }),
    ).toEqual({
      ok: true,
      env: {
        apiBaseUrl: 'https://api.example.com/v1',
        apiTimeoutMs: 5000,
        appName: 'Demo App',
      },
    })
  })

  it.each([
    ['VITE_API_BASE_URL', 'ftp://x'],
    ['VITE_API_BASE_URL', '//protocol-relative.example.com'],
    ['VITE_API_TIMEOUT_MS', 'abc'],
    ['VITE_API_TIMEOUT_MS', '0'],
    ['VITE_API_TIMEOUT_MS', '-1'],
  ])('reports invalid %s=%s by name', (name, value) => {
    const result = parseEnv({ [name]: value })

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.issues.some((issue) => issue.startsWith(name))).toBe(true)
    expect(result.issues.join('\n')).not.toContain(value)
  })

  it('rejects an empty app name', () => {
    expect(parseEnv({ VITE_APP_NAME: '   ' })).toEqual({
      ok: false,
      issues: ['VITE_APP_NAME must not be empty'],
    })
  })
})

describe('getEnv', () => {
  afterEach(() => {
    vi.resetModules()
  })

  it('returns the validated import.meta.env values', async () => {
    vi.stubEnv('VITE_APP_NAME', 'Stubbed App')
    const { getEnv } = await import('./env')

    expect(getEnv().appName).toBe('Stubbed App')
  })

  it('throws EnvConfigError naming the invalid variable', async () => {
    vi.stubEnv('VITE_API_TIMEOUT_MS', '0')
    const { getEnv, EnvConfigError } = await import('./env')

    expect(() => getEnv()).toThrow(EnvConfigError)
    expect(() => getEnv()).toThrow(/VITE_API_TIMEOUT_MS/)
  })
})
