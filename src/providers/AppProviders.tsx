import { useState, type ReactNode } from 'react'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { createQueryClient } from '@/api/queryClient'
import { ShortcutsProvider } from '@/components/shortcuts'
import { ToastProvider } from '@/components/ui/Toast'
import { JobsProvider } from './JobsProvider'

export type AppProvidersProps = {
  children: ReactNode
  // Tests inject a client without retries. The app omits it and gets one client per mount.
  queryClient?: QueryClient
}

export function AppProviders({ children, queryClient }: AppProvidersProps) {
  // The lazy initializer keeps one client across renders, so the query cache survives re-renders.
  const [defaultClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient ?? defaultClient}>
      <JobsProvider>
        <ToastProvider>
          <ShortcutsProvider>{children}</ShortcutsProvider>
        </ToastProvider>
      </JobsProvider>
    </QueryClientProvider>
  )
}
