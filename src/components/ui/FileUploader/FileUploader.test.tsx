import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/errors'
import { FileUploader } from './FileUploader'
import { controlledUpload, dropFiles, makeFile } from './uploadTestHelpers'

describe('FileUploader', () => {
  it('shows an empty state, then progress and status for each file', async () => {
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} />)
    expect(screen.getByText('No files yet.')).toBeInTheDocument()

    dropFiles([makeFile('a.txt')])
    act(() => pending[0].progress(0.5))
    expect(
      screen.getByRole('progressbar', { name: 'Upload progress for a.txt' }),
    ).toHaveAttribute('value', '0.5')
    expect(screen.getByText('Uploading')).toBeInTheDocument()

    await act(async () => pending[0].resolve())
    expect(screen.getByText('Uploaded')).toBeInTheDocument()
  })

  it('cancel and retry buttons work, and a failed retry shows its error', async () => {
    const user = userEvent.setup()
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} />)

    dropFiles([makeFile('a.txt')])
    await user.click(screen.getByRole('button', { name: 'Cancel a.txt' }))
    expect(screen.getByText('Canceled')).toBeInTheDocument()
    expect(screen.queryByText('Upload was canceled.')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry a.txt' }))
    expect(pending).toHaveLength(2)
    await act(async () =>
      pending[1].reject(
        new ApiError('network', '/api/files', 'Network error.'),
      ),
    )
    expect(screen.getByText('Network error.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry a.txt' }))
    await act(async () => pending[2].resolve())
    await user.click(screen.getByRole('button', { name: 'Remove a.txt' }))
    expect(screen.queryByText('a.txt')).not.toBeInTheDocument()
  })

  it('lists rejected files with their reason and never uploads them', () => {
    const { upload, pending } = controlledUpload()
    render(<FileUploader upload={upload} rules={{ maxSizeBytes: 5 }} />)

    dropFiles([makeFile('big.txt', 10)])
    expect(screen.getByRole('alert')).toHaveTextContent('big.txt')
    expect(pending).toHaveLength(0)
  })

  it('calls onComplete with the finished item', async () => {
    const { upload, pending } = controlledUpload()
    const onComplete = vi.fn()
    render(<FileUploader upload={upload} onComplete={onComplete} />)

    dropFiles([makeFile('a.txt')])
    await act(async () => pending[0].resolve())
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'success' }),
    )
  })
})
