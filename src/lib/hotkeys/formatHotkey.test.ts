import { describe, expect, it } from 'vitest'
import { formatHotkey } from '@/lib/hotkeys/formatHotkey'

describe('formatHotkey', () => {
  it('formats per platform', () => {
    expect(formatHotkey('mod+k', { isMac: true })).toBe('⌘ K')
    expect(formatHotkey('mod+k', { isMac: false })).toBe('Ctrl K')
    expect(formatHotkey('mod+shift+n', { isMac: false })).toBe('Ctrl Shift N')
    expect(formatHotkey('esc', { isMac: false })).toBe('Esc')
    expect(formatHotkey('?', { isMac: true })).toBe('?')
  })
})
