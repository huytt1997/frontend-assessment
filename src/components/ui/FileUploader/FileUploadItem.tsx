import { Button } from '@/components/ui/Button'
import type { UploadItem, UploadStatus } from '@/hooks/uploadQueueReducer'
import { formatFileSize } from '@/lib/format'

const STATUS_TEXT: Record<UploadStatus, string> = {
  queued: 'Queued',
  uploading: 'Uploading',
  success: 'Uploaded',
  error: 'Failed',
  canceled: 'Canceled',
}
const PERCENT_SCALE = 100
const PROGRESS_MAX = 1

export type FileUploadItemProps = {
  item: UploadItem
  onCancel: (id: string) => void
  onRetry: (id: string) => void
  onRemove: (id: string) => void
}

// One row per file. Status is always text, never color alone, and each action
// is a real button named after its file.
export function FileUploadItem({
  item,
  onCancel,
  onRetry,
  onRemove,
}: FileUploadItemProps) {
  const { id, status, progress } = item
  const name = item.file.name
  const isActive = status === 'queued' || status === 'uploading'
  const canRetry = status === 'error' || status === 'canceled'
  const isRemovable = status === 'success' || canRetry
  const percent = Math.round(progress * PERCENT_SCALE)

  return (
    <li className="flex flex-col gap-2 rounded-md border border-border bg-surface p-3 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate font-medium text-foreground">{name}</span>
        <span className="text-muted-foreground">
          {formatFileSize(item.file.size)}
        </span>
      </div>
      <progress
        aria-label={`Upload progress for ${name}`}
        value={progress}
        max={PROGRESS_MAX}
        className="w-full"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-foreground">{STATUS_TEXT[status]}</span>
          {status === 'uploading' ? (
            <span className="text-muted-foreground">{percent}%</span>
          ) : null}
          {item.error ? (
            <span className="text-danger">{item.error}</span>
          ) : null}
        </div>
        <div className="flex gap-2">
          {isActive ? (
            <Button
              variant="outline"
              size="sm"
              aria-label={`Cancel ${name}`}
              onClick={() => onCancel(id)}
            >
              Cancel
            </Button>
          ) : null}
          {canRetry ? (
            <Button
              variant="outline"
              size="sm"
              aria-label={`Retry ${name}`}
              onClick={() => onRetry(id)}
            >
              Retry
            </Button>
          ) : null}
          {isRemovable ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Remove ${name}`}
              onClick={() => onRemove(id)}
            >
              Remove
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  )
}
