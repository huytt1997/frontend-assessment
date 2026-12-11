import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/test/render'
import { LazySection } from './LazySection'

const CONTENT = 'Section content'
const SIBLING = 'Sibling section'
const LOADING = 'Loading…'
const RETRY_LABEL = 'Try again'
const FAILURE = new Error('chunk request failed')

function Content() {
  return <p>{CONTENT}</p>
}

describe('LazySection', () => {
  it('shows fallback then content', async () => {
    const load = vi.fn().mockResolvedValue({ default: Content })

    renderWithProviders(<LazySection load={load} />)

    expect(screen.getByText(LOADING)).toBeInTheDocument()
    expect(await screen.findByText(CONTENT)).toBeInTheDocument()
    expect(screen.queryByText(LOADING)).not.toBeInTheDocument()
  })

  it('recovers from a failed import on retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const load = vi
      .fn()
      .mockRejectedValueOnce(FAILURE)
      .mockResolvedValueOnce({ default: Content })
    const { user } = renderWithProviders(<LazySection load={load} />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: RETRY_LABEL }))

    expect(await screen.findByText(CONTENT)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('shows the error again when a retry fails too', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const load = vi
      .fn()
      .mockRejectedValueOnce(FAILURE)
      .mockRejectedValueOnce(FAILURE)
      .mockResolvedValueOnce({ default: Content })
    const { user } = renderWithProviders(<LazySection load={load} />)

    await user.click(await screen.findByRole('button', { name: RETRY_LABEL }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: RETRY_LABEL }))

    expect(await screen.findByText(CONTENT)).toBeInTheDocument()
    expect(load).toHaveBeenCalledTimes(3)
  })

  it('failure is isolated from siblings', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const load = vi.fn().mockRejectedValue(FAILURE)

    renderWithProviders(
      <>
        <p>{SIBLING}</p>
        <LazySection load={load} />
      </>,
    )

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(SIBLING)).toBeInTheDocument()
  })
})
