import { FileDropzone } from '@/components/ui/FileDropzone'
import type { UploadFn } from '@/api/uploadTypes'
import type { UploadItem } from '@/hooks/uploadQueueReducer'
import { useUploadQueue } from '@/hooks/useUploadQueue'
import type { FileValidationRules } from '@/lib/file'
import { FileUploadItem } from './FileUploadItem'
import { useUploadAnnouncements } from './useUploadAnnouncements'

export type FileUploaderProps = {
  upload: UploadFn
  rules?: FileValidationRules
  accept?: string
  multiple?: boolean
  concurrency?: number
  onComplete?: (item: UploadItem) => void
}

const EMPTY_TEXT = 'No files yet.'

// Drop or browse to add files, then watch each upload's progress and status.
// Rejected files never reach the queue: the dropzone reports them itself.
export function FileUploader({
  upload,
  rules,
  accept,
  multiple = true,
  concurrency,
  onComplete,
}: FileUploaderProps) {
  const queue = useUploadQueue({ upload, concurrency, onComplete })
  const announcement = useUploadAnnouncements(queue.items)

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        onFiles={queue.addFiles}
        rules={rules}
        accept={accept}
        multiple={multiple}
      />
      {queue.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{EMPTY_TEXT}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {queue.items.map((item) => (
            <FileUploadItem
              key={item.id}
              item={item}
              onCancel={queue.cancel}
              onRetry={queue.retry}
              onRemove={queue.remove}
            />
          ))}
        </ul>
      )}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  )
}
