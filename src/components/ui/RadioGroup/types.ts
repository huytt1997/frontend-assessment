import type { ReactNode } from 'react'

export type RadioOption = {
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export type RadioOrientation = 'vertical' | 'horizontal'
