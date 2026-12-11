import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EnvConfigError, type AppEnv } from '@/config/env'
import { Root } from './Root'

// Lets one test make the real App throw during render.
const appState = vi.hoisted(() => ({ shouldThrow: false }))

vi.mock('./App', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./App')>()
  return {
    App: () => {
      if (appState.shouldThrow) throw new Error('app crashed')
      return actual.App()
    },
  }
})

const VALID_ENV: AppEnv = {
  apiBaseUrl: '/mock-api',
  apiTimeoutMs: 10000,
  appName: 'React Starter Kit',
}

describe('Root', () => {
  beforeEach(() => {
    appState.shouldThrow = false
  })

  it('renders config error for invalid env', () => {
    const loadEnv = (): AppEnv => {
      throw new EnvConfigError([
        'VITE_API_TIMEOUT_MS must be a whole number of milliseconds',
      ])
    }

    render(<Root loadEnv={loadEnv} />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Configuration error' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'VITE_API_TIMEOUT_MS',
    )
  })

  it('renders app for valid env', async () => {
    render(<Root loadEnv={() => VALID_ENV} />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'React Starter Kit',
      }),
    ).toBeInTheDocument()
  })

  it('shows a retryable failure when the app crashes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    appState.shouldThrow = true

    render(<Root loadEnv={() => VALID_ENV} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The app stopped unexpectedly',
    )

    appState.shouldThrow = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'React Starter Kit',
      }),
    ).toBeInTheDocument()
  })
})
