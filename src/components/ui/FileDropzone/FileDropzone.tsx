import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { FileValidationRules } from '@/lib/file'
import { partitionFiles } from './partitionFiles'
import type { FileRejection } from './types'
import { useDragActive } from './useDragActive'

const DEFAULT_LABEL = 'Upload files'
const DEFAULT_DESCRIPTION = 'Drag files here, or browse to choose them.'
const ACTIVE_TEXT = 'Drop files to upload'
const DISABLED_TEXT = 'Uploads are turned off.'
const BROWSE_TEXT = 'Browse files'
const ICON_SIZE = 32

export type FileDropzoneProps = {
  onFiles: (files: File[]) => void
  onReject?: (rejections: FileRejection[]) => void
  accept?: string
  multiple?: boolean
  disabled?: boolean
  rules?: FileValidationRules
  label?: string
  description?: ReactNode
}

// Accepts files by drag and drop, or through the Browse button, which is the
// keyboard and no-drag path. The active state is a text change as well as a
// border change, so it never depends on color alone.
export function FileDropzone({
  onFiles,
  onReject,
  accept,
  multiple = false,
  disabled = false,
  rules,
  label = DEFAULT_LABEL,
  description = DEFAULT_DESCRIPTION,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const drag = useDragActive(!disabled)
  const [rejections, setRejections] = useState<FileRejection[]>([])

  const receive = (files: File[]) => {
    const result = partitionFiles(files, multiple, rules)
    setRejections(result.rejections)
    // onFiles runs first, so a caller that clears its state there cannot wipe
    // the rejections that onReject reports for the same drop.
    if (result.accepted.length > 0) onFiles(result.accepted)
    if (result.rejections.length > 0) onReject?.(result.rejections)
  }

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    // Always prevent the default, so a drop never navigates to the file.
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = disabled ? 'none' : 'copy'
    }
  }

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    drag.reset()
    if (disabled) return
    receive(Array.from(event.dataTransfer?.files ?? []))
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!disabled) receive(Array.from(event.target.files ?? []))
    // Clear the value so picking the same file again still fires change.
    event.target.value = ''
  }

  return (
    <section
      aria-label={label}
      data-active={drag.active || undefined}
      onDragEnter={drag.enter}
      onDragLeave={drag.leave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        'flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border bg-surface p-6 text-center',
        drag.active && 'border-primary bg-muted',
        disabled && 'opacity-60',
      )}
    >
      <span aria-hidden="true" className="text-muted-foreground">
        <Upload size={ICON_SIZE} />
      </span>
      <p className="text-sm text-foreground">
        {disabled ? DISABLED_TEXT : drag.active ? ACTIVE_TEXT : description}
      </p>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {BROWSE_TEXT}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={handleInputChange}
      />
      {rejections.length > 0 ? (
        <div role="alert" className="text-sm text-danger">
          <ul className="flex flex-col gap-1">
            {rejections.map((rejection) => (
              <li key={rejection.file.name}>
                {rejection.file.name}: {rejection.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
