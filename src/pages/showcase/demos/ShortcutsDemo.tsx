import { useRef } from 'react'
import { useShortcuts } from '@/components/shortcuts'
import { SearchInput } from '@/components/ui/SearchInput'
import { ToastProvider, useToast } from '@/components/ui/Toast'

// Showcase only: a deletable usage example for useShortcuts. It wraps its own ToastProvider.
// See docs/shortcuts.md.
function ShortcutsPanel() {
  const { show } = useToast()
  const searchRef = useRef<HTMLDivElement>(null)

  useShortcuts(
    [
      {
        combo: 'mod+k',
        description: 'Focus the search field',
        handler: () => {
          searchRef.current?.querySelector('input')?.focus()
        },
      },
      {
        combo: 'shift+n',
        description: 'Show a notice',
        handler: () => {
          show({ title: 'Notice', description: 'Shift+N was pressed.' })
        },
      },
    ],
    { scope: 'Shortcuts demo' },
  )

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Registered shortcuts</h2>
      <p className="text-sm text-muted-foreground">
        Press Ctrl+K (Cmd+K on Mac) to focus the search field, or Shift+N to
        show a notice. Press ? on any page to list every shortcut. Shortcuts
        pause while you type in a text field.
      </p>
      <div ref={searchRef}>
        <SearchInput label="Search projects" placeholder="Search projects" />
      </div>
    </section>
  )
}

export default function ShortcutsDemo() {
  return (
    <ToastProvider>
      <ShortcutsPanel />
    </ToastProvider>
  )
}
