import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'

// Showcase only: a deletable usage example for Modal. See docs/components/overlays.md.
export default function ModalDemo() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Untitled project')
  const nameRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Current name: <span className="font-mono">{name}</span>
      </p>
      <div>
        <Button
          onClick={() => {
            setOpen(true)
          }}
        >
          Rename project
        </Button>
      </div>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false)
        }}
        title="Rename project"
        description="Focus starts on the name field. Escape or the backdrop closes the dialog."
        initialFocusRef={nameRef}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false)
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setName(nameRef.current?.value ?? name)
                setOpen(false)
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input ref={nameRef} label="Name" defaultValue={name} />
      </Modal>
    </div>
  )
}
