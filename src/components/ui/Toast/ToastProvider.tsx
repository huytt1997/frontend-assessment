import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  DEFAULT_TOAST_DURATION_MS,
  DEFAULT_TOAST_TONE,
  MAX_VISIBLE_TOASTS,
} from './constants'
import { ToastContext } from './toastContext'
import { ToastViewport } from './ToastViewport'
import type { ToastApi, ToastInput, ToastRecord } from './types'

export type ToastProviderProps = { children: ReactNode }

// Holds the toast queue. When more than MAX_VISIBLE_TOASTS are shown, the oldest
// is dropped. Ids come from a counter, so they are deterministic within a provider.
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<readonly ToastRecord[]>([])
  const lastId = useRef(0)

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback((input: ToastInput) => {
    lastId.current += 1
    const id = `toast-${lastId.current}`
    const record: ToastRecord = {
      id,
      title: input.title,
      description: input.description,
      tone: input.tone ?? DEFAULT_TOAST_TONE,
      durationMs: input.durationMs ?? DEFAULT_TOAST_DURATION_MS,
    }
    setToasts((current) => [...current, record].slice(-MAX_VISIBLE_TOASTS))
    return id
  }, [])

  const api = useMemo<ToastApi>(() => ({ show, dismiss }), [show, dismiss])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}
