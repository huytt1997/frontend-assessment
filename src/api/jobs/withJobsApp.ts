// Test-only: wraps UI in the providers the jobs page needs (query client, job registry, toasts and
// a router). Plain TypeScript with createElement, so the helper needs no .tsx file.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactElement, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { ToastProvider } from '@/components/ui/Toast'
import { JobsProvider } from '@/providers/JobsProvider'
import type { TrackedJob } from '@/types/jobs'

export function withJobsApp(
  ui: ReactNode,
  jobs: readonly TrackedJob[] = [],
): ReactElement {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const routed = createElement(MemoryRouter, null, ui)
  const toasted = createElement(ToastProvider, null, routed)
  const registry = createElement(JobsProvider, {
    initialJobs: jobs,
    children: toasted,
  })
  return createElement(QueryClientProvider, { client: queryClient }, registry)
}
