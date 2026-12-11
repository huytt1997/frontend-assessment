import { createContext } from 'react'
import type { ShortcutsApi } from './types'

// null means no ShortcutsProvider is mounted above the caller.
export const ShortcutsContext = createContext<ShortcutsApi | null>(null)
