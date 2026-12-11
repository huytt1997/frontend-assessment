import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MAX_VISIBLE_TOASTS } from './constants'
import { ToastProvider } from './ToastProvider'
import type { ToastInput } from './types'
import { useToast } from './useToast'

const REGION_NAME = 'Notifications'

// Shows one toast per click, using the given input.
function Launcher({ toast }: { toast: ToastInput }) {
  const { show } = useToast()
  return (
    <button type="button" onClick={() => show(toast)}>
      Notify {toast.title}
    </button>
  )
}

// Shows MAX_VISIBLE_TOASTS + 1 toasts in one click, with titles "Toast 1".."Toast 6".
function Burst() {
  const { show } = useToast()
  return (
    <button
      type="button"
      onClick={() => {
        for (let n = 1; n <= MAX_VISIBLE_TOASTS + 1; n += 1) {
          show({ title: `Toast ${n}`, durationMs: Infinity })
        }
      }}
    >
      Burst
    </button>
  )
}

describe('Toast', () => {
  it('shows toasts with roles by tone', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <Launcher toast={{ title: 'Saved', description: 'Project saved' }} />
        <Launcher toast={{ title: 'Uploaded', tone: 'success' }} />
        <Launcher toast={{ title: 'Delete failed', tone: 'danger' }} />
        <Launcher toast={{ title: 'Quota', tone: 'warning' }} />
      </ToastProvider>,
    )
    const region = screen.getByRole('region', { name: REGION_NAME })

    await user.click(screen.getByRole('button', { name: 'Notify Saved' }))
    await user.click(screen.getByRole('button', { name: 'Notify Uploaded' }))
    await user.click(
      screen.getByRole('button', { name: 'Notify Delete failed' }),
    )
    await user.click(screen.getByRole('button', { name: 'Notify Quota' }))

    // Three non-danger toasts use role="status"; the danger one uses role="alert".
    const statuses = within(region).getAllByRole('status')
    expect(statuses).toHaveLength(3)
    expect(statuses[0]).toHaveTextContent('Saved')
    expect(statuses[0]).toHaveTextContent('Project saved')
    expect(statuses[1]).toHaveTextContent('Uploaded')
    expect(statuses[2]).toHaveTextContent('Quota')

    const alert = within(region).getByRole('alert')
    expect(alert).toHaveTextContent('Delete failed')
  })

  // fireEvent, not user-event: RTL's async wrapper waits on a real setTimeout(0),
  // which never fires under Vitest's fake timers.
  it('auto and manual dismiss', () => {
    vi.useFakeTimers()
    try {
      render(
        <ToastProvider>
          <Launcher toast={{ title: 'Timed', durationMs: 1000 }} />
          <Launcher toast={{ title: 'Sticky', durationMs: Infinity }} />
          <Launcher toast={{ title: 'Dismissed by hand' }} />
        </ToastProvider>,
      )
      const region = screen.getByRole('region', { name: REGION_NAME })

      fireEvent.click(screen.getByRole('button', { name: 'Notify Timed' }))
      fireEvent.click(screen.getByRole('button', { name: 'Notify Sticky' }))
      fireEvent.click(
        screen.getByRole('button', { name: 'Notify Dismissed by hand' }),
      )

      fireEvent.click(
        within(region).getAllByRole('button', {
          name: 'Dismiss notification',
        })[2],
      )
      expect(within(region).queryByText('Dismissed by hand')).toBeNull()

      act(() => {
        vi.advanceTimersByTime(999)
      })
      expect(within(region).getByText('Timed')).toBeInTheDocument()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(within(region).queryByText('Timed')).toBeNull()

      // Infinity disables the timer entirely.
      act(() => {
        vi.advanceTimersByTime(60 * 60 * 1000)
      })
      expect(within(region).getByText('Sticky')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('caps visible toasts', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <Burst />
      </ToastProvider>,
    )
    const region = screen.getByRole('region', { name: REGION_NAME })

    await user.click(screen.getByRole('button', { name: 'Burst' }))

    const dismissButtons = within(region).getAllByRole('button', {
      name: 'Dismiss notification',
    })
    expect(dismissButtons).toHaveLength(MAX_VISIBLE_TOASTS)
    expect(within(region).queryByText('Toast 1')).toBeNull()
    expect(within(region).getByText('Toast 2')).toBeInTheDocument()
    expect(
      within(region).getByText(`Toast ${MAX_VISIBLE_TOASTS + 1}`),
    ).toBeInTheDocument()
  })

  it('throws outside provider', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)
    try {
      expect(() => render(<Launcher toast={{ title: 'Orphan' }} />)).toThrow(
        /ToastProvider/,
      )
    } finally {
      consoleError.mockRestore()
    }
  })
})
