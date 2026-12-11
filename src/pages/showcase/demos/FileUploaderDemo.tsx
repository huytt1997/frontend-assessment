import { FileUploader } from '@/components/ui/FileUploader'
import type { FileValidationRules } from '@/lib/file'
import { createFakeUploadTransport } from './fakeUploadTransport'

// Showcase only: a deletable example of FileUploader. See docs/components/upload.md.
const ONE_MEGABYTE = 1024 * 1024
const DEMO_RULES: FileValidationRules = { maxSizeBytes: ONE_MEGABYTE }
const demoUpload = createFakeUploadTransport()

export default function FileUploaderDemo() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Demo transport: no server is contacted. Progress is simulated, and a
        file whose name contains "fail" fails on purpose so you can try Retry.
      </p>
      <FileUploader upload={demoUpload} rules={DEMO_RULES} concurrency={2} />
    </div>
  )
}
