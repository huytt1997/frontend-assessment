// Shared control chrome for text-like fields. Focus rings come from the global
// :focus-visible rule in src/index.css, so controls do not restyle them here.
export const controlBaseClasses =
  'w-full rounded-md border bg-background text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50'

export const controlValidClasses = 'border-input'

// An invalid control also shows its message as text (see FieldMessages), so the
// error is never conveyed by the border colour alone.
export const controlInvalidClasses = 'border-danger'
