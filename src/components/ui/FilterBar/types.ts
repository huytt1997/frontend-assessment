import type { SelectOption } from '@/components/ui/Select'

// One Select filter. `placeholder` is the empty choice, meaning "no filter".
export type FilterDefinition = {
  id: string
  label: string
  options: readonly SelectOption[]
  placeholder?: string
}
