// Tailwind only sees literal class strings, so the selected and unselected states are static entries.
export const tabListClasses = 'flex gap-1 border-b border-border'

export const tabBaseClasses =
  '-mb-px border-b-2 px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50'

export const tabStateClasses = {
  selected: 'border-primary text-primary',
  unselected: 'border-transparent text-muted-foreground hover:text-foreground',
} as const
