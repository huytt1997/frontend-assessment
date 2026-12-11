import { describe, expect, it } from 'vitest'
import {
  matchesHotkey,
  type HotkeyEventLike,
} from '@/lib/hotkeys/matchesHotkey'
import { parseHotkey } from '@/lib/hotkeys/parseHotkey'

const MAC = { isMac: true }
const OTHER = { isMac: false }

function keyEvent(overrides: Partial<HotkeyEventLike>): HotkeyEventLike {
  return {
    key: 'k',
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...overrides,
  }
}

describe('matchesHotkey', () => {
  it('mod per platform', () => {
    const hotkey = parseHotkey('mod+k')

    expect(matchesHotkey(keyEvent({ metaKey: true }), hotkey, MAC)).toBe(true)
    expect(matchesHotkey(keyEvent({ ctrlKey: true }), hotkey, MAC)).toBe(false)
    expect(matchesHotkey(keyEvent({ ctrlKey: true }), hotkey, OTHER)).toBe(true)
    expect(matchesHotkey(keyEvent({ metaKey: true }), hotkey, OTHER)).toBe(
      false,
    )
  })

  it('rejects extra modifiers', () => {
    const hotkey = parseHotkey('mod+k')

    expect(
      matchesHotkey(keyEvent({ ctrlKey: true, shiftKey: true }), hotkey, OTHER),
    ).toBe(false)
    expect(
      matchesHotkey(keyEvent({ ctrlKey: true, altKey: true }), hotkey, OTHER),
    ).toBe(false)
  })

  it('matches keys case-insensitively and rejects other keys', () => {
    const hotkey = parseHotkey('shift+k')

    expect(
      matchesHotkey(keyEvent({ key: 'K', shiftKey: true }), hotkey, OTHER),
    ).toBe(true)
    expect(
      matchesHotkey(keyEvent({ key: 'j', shiftKey: true }), hotkey, OTHER),
    ).toBe(false)
  })

  it('treats a question mark key as Shift+/ on any layout', () => {
    const questionMark = parseHotkey('?')
    const shiftSlash = parseHotkey('shift+/')

    expect(
      matchesHotkey(
        keyEvent({ key: '?', shiftKey: true }),
        questionMark,
        OTHER,
      ),
    ).toBe(true)
    expect(matchesHotkey(keyEvent({ key: '?' }), shiftSlash, OTHER)).toBe(true)
    expect(matchesHotkey(keyEvent({ key: '/' }), shiftSlash, OTHER)).toBe(false)
  })
})
