import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastItem } from './ToastItem'
import type { ToastRecord } from './types'

const TOAST: ToastRecord = {
  id: 'toast-1',
  title: 'Saved',
  tone: 'neutral',
  durationMs: 1000,
}

describe('ToastItem timer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('calls onDismiss once when durationMs elapses', () => {
    const onDismiss = vi.fn()
    render(<ToastItem toast={TOAST} onDismiss={onDismiss} />)

    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(onDismiss).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(onDismiss).toHaveBeenCalledWith('toast-1')
  })

  it('never fires onDismiss after it unmounts', () => {
    const onDismiss = vi.fn()
    const { unmount } = render(
      <ToastItem toast={TOAST} onDismiss={onDismiss} />,
    )

    unmount()
    act(() => {
      vi.advanceTimersByTime(TOAST.durationMs)
    })
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('never auto-dismisses when durationMs is Infinity', () => {
    const onDismiss = vi.fn()
    render(
      <ToastItem
        toast={{ ...TOAST, durationMs: Infinity }}
        onDismiss={onDismiss}
      />,
    )

    act(() => {
      vi.advanceTimersByTime(60 * 60 * 1000)
    })
    expect(onDismiss).not.toHaveBeenCalled()
  })
})
