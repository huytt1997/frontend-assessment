import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'

// Demo only: stands in for a real request. The delay lets the pending state show.
const SIMULATED_DELETE_MS = 1000

function simulateDelete(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, SIMULATED_DELETE_MS)
  })
}

// Showcase only: a deletable usage example for ConfirmDialog. See docs/components/overlays.md.
export default function ConfirmDialogDemo() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('Nothing deleted yet.')

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {status}
      </p>
      <div>
        <Button
          variant="danger"
          onClick={() => {
            setOpen(true)
          }}
        >
          Delete project
        </Button>
      </div>
      <ConfirmDialog
        open={open}
        tone="danger"
        title="Delete project?"
        message="The project and its files will be removed. Confirm applies after a short simulated delay."
        confirmLabel="Delete"
        cancelLabel="Keep"
        onConfirm={async () => {
          await simulateDelete()
          setOpen(false)
          setStatus('Project deleted (simulated).')
        }}
        onCancel={() => {
          setOpen(false)
          setStatus('Delete cancelled.')
        }}
      />
    </div>
  )
}
