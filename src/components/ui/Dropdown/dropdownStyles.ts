// Tailwind only sees literal class strings, so every alignment is a static entry here.
export const menuPanelClasses =
  'absolute top-full z-40 mt-1 flex min-w-48 flex-col gap-0.5 rounded-md border border-border bg-background p-1 shadow-lg'

export const menuAlignClasses = {
  start: 'left-0',
  end: 'right-0',
} as const

export const menuItemClasses =
  'flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm hover:bg-muted focus:bg-muted focus:outline-none disabled:pointer-events-none disabled:opacity-50'
