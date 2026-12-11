import { useState } from 'react'
import { FileDropzone, type FileRejection } from '@/components/ui/FileDropzone'
import { formatFileSize } from '@/lib/format'
import type { FileValidationRules } from '@/lib/file'

// Showcase only: a deletable example of FileDropzone. See docs/components/drag-drop.md.
const ONE_MEGABYTE = 1024 * 1024
const DEMO_RULES: FileValidationRules = {
  maxSizeBytes: ONE_MEGABYTE,
  acceptedTypes: ['image/*', '.pdf'],
}
const DEMO_ACCEPT = 'image/*,.pdf'

type DemoFile = { name: string; size: number }

export default function FileDropzoneDemo() {
  const [accepted, setAccepted] = useState<DemoFile[]>([])
  const [rejected, setRejected] = useState<FileRejection[]>([])

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        label="Upload attachments"
        multiple
        accept={DEMO_ACCEPT}
        rules={DEMO_RULES}
        description={`Drop images or PDFs up to ${formatFileSize(ONE_MEGABYTE)} here, or browse to choose them.`}
        onFiles={(files) => {
          setRejected([])
          setAccepted(
            files.map((file) => ({ name: file.name, size: file.size })),
          )
        }}
        onReject={setRejected}
      />
      <div className="flex flex-col gap-1 text-sm">
        <h3 className="font-semibold text-foreground">Accepted</h3>
        {accepted.length === 0 ? (
          <p className="text-muted-foreground">No files accepted yet.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {accepted.map((file) => (
              <li key={file.name} className="text-foreground">
                {file.name} ({formatFileSize(file.size)})
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col gap-1 text-sm">
        <h3 className="font-semibold text-foreground">Rejected</h3>
        {rejected.length === 0 ? (
          <p className="text-muted-foreground">No files rejected.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {rejected.map((rejection) => (
              <li key={rejection.file.name} className="text-danger">
                {rejection.file.name} ({formatFileSize(rejection.file.size)}):{' '}
                {rejection.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
