import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FileDropzone } from './FileDropzone'

const ACTIVE_TEXT = 'Drop files to upload'
const DISABLED_TEXT = 'Uploads are turned off.'
const BROWSE_NAME = 'Browse files'
const ZONE_NAME = 'Upload files'

function makeFile(name: string, type: string, size = 3): File {
  return new File(['x'.repeat(size)], name, { type })
}

function dataTransferOf(files: File[]) {
  return { files, types: ['Files'] }
}

function renderZone(props: Partial<Parameters<typeof FileDropzone>[0]> = {}) {
  const onFiles = vi.fn()
  const onReject = vi.fn()
  render(
    <FileDropzone
      label={ZONE_NAME}
      onFiles={onFiles}
      onReject={onReject}
      {...props}
    />,
  )
  const zone = screen.getByRole('region', { name: ZONE_NAME })
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) {
    throw new Error('file input not rendered')
  }
  return { onFiles, onReject, zone, input }
}

describe('FileDropzone drag and drop', () => {
  it('accepts dropped files', () => {
    const { onFiles, zone } = renderZone({ multiple: true })
    const first = makeFile('a.png', 'image/png')
    const second = makeFile('b.png', 'image/png')

    fireEvent.drop(zone, { dataTransfer: dataTransferOf([first, second]) })

    expect(onFiles).toHaveBeenCalledTimes(1)
    expect(onFiles).toHaveBeenCalledWith([first, second])
  })

  it('keeps only the first dropped file when multiple is off', () => {
    const { onFiles, zone } = renderZone()
    const first = makeFile('a.png', 'image/png')
    const second = makeFile('b.png', 'image/png')

    fireEvent.drop(zone, { dataTransfer: dataTransferOf([first, second]) })

    expect(onFiles).toHaveBeenCalledWith([first])
  })

  it('shows active state while dragging', () => {
    const { zone } = renderZone()
    const dataTransfer = dataTransferOf([])

    expect(screen.queryByText(ACTIVE_TEXT)).not.toBeInTheDocument()

    fireEvent.dragEnter(zone, { dataTransfer })
    expect(screen.getByText(ACTIVE_TEXT)).toBeInTheDocument()

    // Entering a child after the zone must not clear the active state.
    fireEvent.dragEnter(screen.getByText(BROWSE_NAME, { exact: false }), {
      dataTransfer,
    })
    fireEvent.dragLeave(zone, { dataTransfer })
    expect(screen.getByText(ACTIVE_TEXT)).toBeInTheDocument()

    fireEvent.dragLeave(screen.getByText(BROWSE_NAME, { exact: false }), {
      dataTransfer,
    })
    expect(screen.queryByText(ACTIVE_TEXT)).not.toBeInTheDocument()
  })

  it('ignores drags that carry no files', () => {
    const { zone } = renderZone()

    fireEvent.dragEnter(zone, { dataTransfer: { types: ['text/plain'] } })

    expect(screen.queryByText(ACTIVE_TEXT)).not.toBeInTheDocument()
  })
})

describe('FileDropzone browse, validation and disabled', () => {
  it('selects files via browse', () => {
    const { onFiles, input } = renderZone()
    const picked = makeFile('c.pdf', 'application/pdf')

    fireEvent.click(screen.getByRole('button', { name: BROWSE_NAME }))
    fireEvent.change(input, { target: { files: [picked] } })

    expect(onFiles).toHaveBeenCalledWith([picked])
  })

  it('rejects invalid files', () => {
    const { onFiles, onReject, zone } = renderZone({
      multiple: true,
      rules: { acceptedTypes: ['image/png'], maxSizeBytes: 5 },
    })
    const valid = makeFile('ok.png', 'image/png', 3)
    const wrongType = makeFile('bad.txt', 'text/plain', 3)

    fireEvent.drop(zone, {
      dataTransfer: dataTransferOf([valid, wrongType]),
    })

    expect(onFiles).toHaveBeenCalledWith([valid])
    expect(onReject).toHaveBeenCalledWith([
      {
        file: wrongType,
        reason: 'invalid-type',
        message: 'File type is not accepted.',
      },
    ])
    expect(screen.getByRole('alert')).toHaveTextContent('bad.txt')
  })

  it('reports oversized files with the too-large reason', () => {
    const { onFiles, onReject, zone } = renderZone({
      rules: { maxSizeBytes: 5 },
    })
    const big = makeFile('big.png', 'image/png', 10)

    fireEvent.drop(zone, { dataTransfer: dataTransferOf([big]) })

    expect(onFiles).not.toHaveBeenCalled()
    expect(onReject).toHaveBeenCalledWith([
      expect.objectContaining({ file: big, reason: 'too-large' }),
    ])
  })

  it('disabled ignores input', () => {
    const { onFiles, onReject, zone } = renderZone({ disabled: true })

    fireEvent.drop(zone, {
      dataTransfer: dataTransferOf([makeFile('a.png', 'image/png')]),
    })

    expect(onFiles).not.toHaveBeenCalled()
    expect(onReject).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: BROWSE_NAME })).toBeDisabled()
    expect(screen.getByText(DISABLED_TEXT)).toBeInTheDocument()
  })
})
