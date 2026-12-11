import { Button } from '@/components/ui/Button'
import { ToastProvider, useToast } from '@/components/ui/Toast'

// Showcase only: this demo wraps its own ToastProvider. See docs/components/overlays.md.
function ToastButtons() {
  const { show } = useToast()

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() => {
          show({
            title: 'Saved',
            description: 'Changes are stored.',
            tone: 'success',
          })
        }}
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          show({
            title: 'Heads up',
            description: 'Quota is nearly full.',
            tone: 'warning',
          })
        }}
      >
        Warning
      </Button>
      <Button
        variant="danger"
        onClick={() => {
          show({
            title: 'Upload failed',
            description: 'Try again later.',
            tone: 'danger',
          })
        }}
      >
        Danger
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          show({ title: 'Sticky notice', durationMs: Infinity })
        }}
      >
        Sticky
      </Button>
    </div>
  )
}

export default function ToastDemo() {
  return (
    <ToastProvider>
      <ToastButtons />
    </ToastProvider>
  )
}
