import { useContext } from 'react'
import { ToastContext } from './toastContext'
import type { ToastApi } from './types'

// Returns show() and dismiss(). Must be called inside a ToastProvider.
export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (api === null) {
    throw new Error('useToast must be used inside a <ToastProvider>.')
  }
  return api
}
