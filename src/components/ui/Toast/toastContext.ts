import { createContext } from 'react'
import type { ToastApi } from './types'

// null means no ToastProvider is mounted above the caller.
export const ToastContext = createContext<ToastApi | null>(null)
