import { describe, expect, it } from 'vitest'
import { parseHotkey } from '@/lib/hotkeys/parseHotkey'

describe('parseHotkey', () => {
  it('parses combos and aliases', () => {
    expect(parseHotkey('mod+shift+k')).toEqual({
      key: 'k',
      mod: true,
      shift: true,
      alt: false,
      ctrl: false,
      meta: false,
    })
    expect(parseHotkey('Ctrl+Alt+ArrowUp')).toEqual({
      key: 'arrowup',
      mod: false,
      shift: false,
      alt: true,
      ctrl: true,
      meta: false,
    })
    expect(parseHotkey('meta+esc').key).toBe('escape')
    expect(parseHotkey('space').key).toBe(' ')
    expect(parseHotkey('?').key).toBe('?')
    expect(parseHotkey('shift+/')).toMatchObject({ key: '/', shift: true })
  })

  it('throws on invalid combos', () => {
    expect(() => parseHotkey('')).toThrow('Invalid hotkey')
    expect(() => parseHotkey('hyper+k')).toThrow('Invalid hotkey')
    expect(() => parseHotkey('ctrl+')).toThrow('Invalid hotkey')
    expect(() => parseHotkey('shift')).toThrow('Invalid hotkey')
  })
})
