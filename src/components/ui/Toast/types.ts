import type { Tone } from '@/types/ui'

export type ToastInput = {
  title: string
  description?: string
  tone?: Tone
  // Milliseconds before auto-dismiss. Infinity keeps the toast until it is dismissed.
  durationMs?: number
}

// A toast after defaults are applied. `id` is assigned by the provider.
export type ToastRecord = {
  id: string
  title: string
  description?: string
  tone: Tone
  durationMs: number
}

export type ToastApi = {
  show: (toast: ToastInput) => string
  dismiss: (id: string) => void
}
