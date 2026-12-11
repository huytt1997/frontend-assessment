# Keyboard shortcuts

The kit has two layers: `useHotkeys` for a single component that needs raw hotkeys, and the
shortcuts registry (`ShortcutsProvider` and `useShortcuts`) for app-wide shortcuts that show up
in the help dialog. Press `?` on any page to open **Keyboard shortcuts**.

Live example: `/components/shortcuts` (`src/pages/showcase/demos/ShortcutsDemo.tsx`, deletable).

## Combos

A combo is modifiers and one key joined by `+`, matched case-insensitively:

- `mod+k`: Cmd+K on Mac (Meta) and Ctrl+K elsewhere.
- `ctrl`, `meta`, `alt`, `shift`: literal modifiers. Extra modifiers do not match (`mod+k` does not fire for Ctrl+Shift+K).
- Aliases: `esc` is `escape`, `space` is the space key. Arrow keys are `arrowup`, `arrowdown`, `arrowleft`, `arrowright`.
- `?` matches the question-mark key on any layout. `shift+/` also matches it.
- Sequences such as `g h` are not supported.

`parseHotkey` throws `Invalid hotkey` for an empty key, an unknown modifier or a modifier used as the key. An invalid combo fails when it is registered, not when it is pressed.

## Rules

- **Text fields are skipped.** A binding does not fire while focus is in an `input`, `textarea`, `select`, or a `contenteditable` element, unless it sets `allowInInputs: true`.
- **Handled keys are skipped.** An event whose `defaultPrevented` is already true is ignored. A component that handles Escape (for example `SearchInput` clearing itself) keeps its key.
- **Open dialogs pause shortcuts.** While any `aria-modal="true"` dialog is open (including the help dialog), registry shortcuts do not run. Focus stays inside the dialog.
- **Default action.** A matched binding calls `preventDefault()` unless it sets `preventDefault: false`.
- **Repeated combo.** When two bindings claim the same combo on this platform, the last registration wins and a `console.warn` names the combo. The help dialog lists only the winning binding.
- **Browser-reserved combos cannot be overridden.** Browsers and the OS handle combos such as `mod+w`, `mod+t`, `mod+n` and `mod+r` before the page sees them in some cases. Avoid them.

## Usage

```tsx
import { useShortcuts } from '@/components/shortcuts'

function SearchPage() {
  useShortcuts(
    [
      {
        combo: 'mod+k',
        description: 'Focus the search field',
        handler: () => {
          searchRef.current?.focus()
        },
      },
    ],
    { scope: 'Search' },
  )
  // ...
}
```

`useShortcuts` registers while mounted and must be called inside a `ShortcutsProvider`. `AppProviders` and `renderWithProviders` already include one. Handlers always run the latest render's version, and re-registration happens only when a combo, description or flag changes.

To use raw hotkeys without the registry (no help dialog entry), call `useHotkeys(bindings, options)` from `@/hooks/useHotkeys`. It takes the same bindings, plus `enabled` and `canHandle`.

## Help dialog

`ShortcutsHelpDialog` is a `Modal`, so it reuses the Modal focus trap: focus moves in on open, Tab stays inside, Escape closes it and focus returns to the element that had it. Shortcuts are grouped by scope, and each combo is shown as it reads on the current platform (`⌘ K` on Mac, `Ctrl K` elsewhere).

## Testing

Unit tests cover parsing, matching, the hook and the registry. The Playwright spec `e2e/shortcuts.spec.ts` covers `?` opening help, the demo shortcut, and typing `?` in a text field doing nothing.
