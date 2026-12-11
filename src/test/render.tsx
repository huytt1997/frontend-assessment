import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  render,
  type RenderOptions,
  type RenderResult,
} from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ShortcutsProvider } from '@/components/shortcuts'
import { JobsProvider } from '@/providers/JobsProvider'

export { screen, waitFor, within } from '@testing-library/react'

const DEFAULT_ROUTE = '/'

export type RenderWithProvidersOptions = { route?: string } & Omit<
  RenderOptions,
  'wrapper'
>

export type RenderWithProvidersResult = RenderResult & {
  user: UserEvent
  queryClient: QueryClient
}

// Renders `ui` inside a fresh QueryClient (no retries, no GC timers, so tests
// stay deterministic), a MemoryRouter starting at `route`, a JobsProvider and a
// ShortcutsProvider. ToastProvider is not included: its always-rendered viewport
// would appear inside every test container, so toast-using tests add it themselves.
export function renderWithProviders(
  ui: ReactElement,
  options: RenderWithProvidersOptions = {},
): RenderWithProvidersResult {
  const { route = DEFAULT_ROUTE, ...renderOptions } = options
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })
  const user = userEvent.setup()

  const result = render(ui, {
    ...renderOptions,
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>
          <JobsProvider>
            <ShortcutsProvider>{children}</ShortcutsProvider>
          </JobsProvider>
        </MemoryRouter>
      </QueryClientProvider>
    ),
  })

  return { ...result, user, queryClient }
}
