import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { FileUploader } from './FileUploader'
import { controlledUpload, dropFiles, makeFile } from './uploadTestHelpers'

function liveRegion(): HTMLElement {
  return screen.getByRole('status')
}

describe('FileUploader status announcements', () => {
  it('is a polite live region that starts empty', () => {
    const { upload } = controlledUpload()
    render(<FileUploader upload={upload} />)

    expect(liveRegion()).toHaveAttribute('aria-live', 'polite')
    expect(liveRegion()).toBeEmptyDOMElement()
  })

  it('announces a successful upload', async () => {
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} />)

    dropFiles([makeFile('a.txt')])
    await act(async () => pending[0].resolve())

    expect(liveRegion()).toHaveTextContent('a.txt: Uploaded')
  })

  it('announces a failed upload with its error message', async () => {
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} />)

    dropFiles([makeFile('a.txt')])
    await act(async () =>
      pending[0].reject(
        new ApiError('network', '/api/files', 'Network error.'),
      ),
    )

    expect(liveRegion()).toHaveTextContent('a.txt: Failed: Network error.')
  })

  it('announces a canceled upload', async () => {
    const user = userEvent.setup()
    const { upload } = controlledUpload()
    render(<FileUploader upload={upload} />)

    dropFiles([makeFile('a.txt')])
    await user.click(screen.getByRole('button', { name: 'Cancel a.txt' }))

    expect(liveRegion()).toHaveTextContent('a.txt: Canceled')
  })

  it('does not announce progress ticks', async () => {
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} />)

    dropFiles([makeFile('a.txt')])
    act(() => pending[0].progress(0.25))
    act(() => pending[0].progress(0.5))

    expect(liveRegion()).toBeEmptyDOMElement()
  })

  it('announces each new finish when a retried file fails again', async () => {
    const user = userEvent.setup()
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} />)

    dropFiles([makeFile('a.txt')])
    await user.click(screen.getByRole('button', { name: 'Cancel a.txt' }))
    await user.click(screen.getByRole('button', { name: 'Retry a.txt' }))
    await act(async () =>
      pending[1].reject(
        new ApiError('network', '/api/files', 'Network error.'),
      ),
    )

    expect(liveRegion()).toHaveTextContent('a.txt: Failed: Network error.')
  })
})
