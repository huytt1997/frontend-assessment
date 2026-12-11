import { act, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/components/ui/Toast'
import { renderWithProviders } from '@/test/render'
import type { UserEvent } from '@testing-library/user-event'
import { FormExamplePage, type SubmitContactRequest } from './FormExamplePage'

const SEND_LABEL = 'Send request'
const SERVER_ERROR = /could not be sent/i

function renderPage(submit: SubmitContactRequest) {
  return renderWithProviders(
    <ToastProvider>
      <FormExamplePage submit={submit} />
    </ToastProvider>,
  )
}

const textbox = (name: RegExp) => screen.getByRole('textbox', { name })

// Fills every control with a valid value. Priority has no default, so it is picked here
// unless a test opts out.
async function fillValidForm(user: UserEvent, priority = true) {
  await user.type(textbox(/^name/i), 'Ada Example')
  await user.type(textbox(/^email/i), 'ada@example.com')
  await user.selectOptions(
    screen.getByRole('combobox', { name: /^topic/i }),
    'support',
  )
  if (priority) await user.click(screen.getByRole('radio', { name: /^high/i }))
  await user.type(textbox(/^message/i), 'Please check my order status.')
  await user.click(screen.getByRole('checkbox', { name: /terms/i }))
}

describe('FormExamplePage', () => {
  it('shows errors and focuses first invalid field', async () => {
    const submit = vi.fn<SubmitContactRequest>()
    const { user } = renderPage(submit)

    await user.click(screen.getByRole('button', { name: SEND_LABEL }))

    expect(
      await screen.findByText('Name must be at least 2 characters'),
    ).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Choose a topic')).toBeInTheDocument()
    expect(screen.getByText('Choose a priority')).toBeInTheDocument()
    expect(
      screen.getByText('Message must be at least 10 characters'),
    ).toBeInTheDocument()
    expect(screen.getByText('You must accept the terms')).toBeInTheDocument()

    const name = textbox(/^name/i)
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription(
      'Name must be at least 2 characters',
    )
    expect(name).toHaveFocus()
    expect(submit).not.toHaveBeenCalled()
  })

  it('focuses the priority radio when it is the only invalid field', async () => {
    const submit = vi.fn<SubmitContactRequest>()
    const { user } = renderPage(submit)
    await fillValidForm(user, false)

    await user.click(screen.getByRole('button', { name: SEND_LABEL }))

    expect(await screen.findByText('Choose a priority')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /^low/i })).toHaveFocus()
    expect(submit).not.toHaveBeenCalled()
  })

  it('submits successfully', async () => {
    let finish: () => void = () => undefined
    const submit = vi.fn<SubmitContactRequest>(
      () => new Promise<void>((resolve) => (finish = resolve)),
    )
    const { user } = renderPage(submit)
    await fillValidForm(user)

    const send = screen.getByRole('button', { name: SEND_LABEL })
    await user.click(send)

    expect(send).toBeDisabled()
    expect(send).toHaveAttribute('aria-busy', 'true')
    await user.click(send)
    expect(submit).toHaveBeenCalledTimes(1)
    expect(submit.mock.calls[0]?.[0]).toEqual({
      name: 'Ada Example',
      email: 'ada@example.com',
      topic: 'support',
      priority: 'high',
      message: 'Please check my order status.',
      acceptTerms: true,
    })

    await act(async () => finish())

    expect(await screen.findByText('Request sent')).toBeInTheDocument()
    expect(textbox(/^name/i)).toHaveValue('')
    expect(screen.getByRole('button', { name: SEND_LABEL })).toBeEnabled()
  })

  it('shows server error and keeps values', async () => {
    const submit = vi
      .fn<SubmitContactRequest>()
      .mockRejectedValue(new Error('network down'))
    const { user } = renderPage(submit)
    await fillValidForm(user)

    await user.click(screen.getByRole('button', { name: SEND_LABEL }))

    expect(await screen.findByRole('alert')).toHaveTextContent(SERVER_ERROR)
    expect(screen.queryByText(/network down/)).not.toBeInTheDocument()
    expect(textbox(/^name/i)).toHaveValue('Ada Example')
    expect(screen.queryByText('Request sent')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: SEND_LABEL })).toBeEnabled()
  })

  it('unmounting while a submit is pending logs no React warnings', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let finish: () => void = () => undefined
    const submit = vi.fn<SubmitContactRequest>(
      () => new Promise<void>((resolve) => (finish = resolve)),
    )
    const { user, unmount } = renderPage(submit)
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: SEND_LABEL }))

    unmount()
    await act(async () => finish())

    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })
})
