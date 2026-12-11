import type { ReactNode } from 'react'

export type DropdownItem = {
  id: string
  label: ReactNode
  onSelect: () => void
  icon?: ReactNode
  disabled?: boolean
  tone?: 'default' | 'danger'
}
