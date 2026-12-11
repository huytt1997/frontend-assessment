# Overlays

Four hand-rolled overlay components under `src/components/ui/<Name>/`, built to the WAI-ARIA patterns. There is no headless-UI library. Each folder has its component, its tests and an `index.ts` with named exports. The showcase demos in `src/pages/showcase/demos/` are deletable examples, not part of the API.

## Modal

A `role="dialog"` with `aria-modal="true"`, rendered into `document.body` through a portal. The title labels the dialog, and the optional description describes it.

| Prop              | Type                             | Default  | Notes                                                                                               |
| ----------------- | -------------------------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `open`            | `boolean`                        | required | `false` renders nothing.                                                                            |
| `onClose`         | `() => void`                     | required | Called by Escape (unless a child already handled it), the close button and a backdrop click.        |
| `title`           | `string`                         | required | Becomes the accessible name.                                                                        |
| `description`     | `ReactNode`                      | none     | Becomes the accessible description.                                                                 |
| `children`        | `ReactNode`                      | none     | Body content.                                                                                       |
| `footer`          | `ReactNode`                      | none     | Right-aligned actions below the body.                                                               |
| `size`            | `'sm' \| 'md' \| 'lg'`           | `'md'`   | Maximum width of the panel.                                                                         |
| `closeOnBackdrop` | `boolean`                        | `true`   | `false` makes a backdrop click do nothing.                                                          |
| `initialFocusRef` | `RefObject<HTMLElement \| null>` | none     | Element that receives focus on open. Otherwise the first focusable element (the close button) does. |

Focus rules:

- On open, focus moves into the dialog (`initialFocusRef`, else the first focusable element, else the dialog container).
- Tab and Shift+Tab cycle inside the dialog. Focus that lands outside is pulled back in.
- On close, focus returns to the element that had it before the dialog opened.
- While open, the page behind it does not scroll. The previous `overflow` value is restored on close or unmount.

```tsx
<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Rename project"
  footer={<Button onClick={save}>Save</Button>}
>
  <Input label="Name" />
</Modal>
```

## ConfirmDialog

A `Modal` with a message and two actions. Cancel receives initial focus, so Enter does not confirm a destructive action by accident.

| Prop           | Type                          | Default     | Notes                                                                                 |
| -------------- | ----------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `open`         | `boolean`                     | required    |                                                                                       |
| `title`        | `string`                      | required    |                                                                                       |
| `message`      | `ReactNode`                   | required    |                                                                                       |
| `confirmLabel` | `string`                      | `'Confirm'` |                                                                                       |
| `cancelLabel`  | `string`                      | `'Cancel'`  |                                                                                       |
| `tone`         | `'default' \| 'danger'`       | `'default'` | `danger` uses the danger button.                                                      |
| `onConfirm`    | `() => void \| Promise<void>` | required    | An async handler keeps the dialog open with the Confirm button busy until it settles. |
| `onCancel`     | `() => void`                  | required    | Called by Cancel, Escape, the close button and a backdrop click.                      |

While `onConfirm` is pending, Cancel is disabled and Escape and the backdrop do nothing. If `onConfirm` rejects, the dialog stays open and shows an inline `role="alert"` message. The caller closes the dialog by setting `open` to `false` once the action succeeds.

## Dropdown

A menu button. The trigger has `aria-haspopup="menu"` and `aria-expanded`, and the menu is a `role="menu"` of `role="menuitem"` buttons.

| Prop             | Type                      | Default     | Notes                                                                                         |
| ---------------- | ------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| `label`          | `ReactNode`               | required    | Trigger content.                                                                              |
| `items`          | `readonly DropdownItem[]` | required    | `{ id, label, onSelect, icon?, disabled?, tone? }`. `DropdownItem` is in `Dropdown/types.ts`. |
| `align`          | `'start' \| 'end'`        | `'start'`   | Which trigger edge the menu aligns to.                                                        |
| `triggerVariant` | `ButtonVariant`           | `'outline'` | Button variant for the trigger.                                                               |

Keyboard:

| Key                | Where           | Action                                                                                                                                                     |
| ------------------ | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enter, Space       | Trigger         | Opens the menu and focuses the first item.                                                                                                                 |
| ArrowDown          | Trigger         | Opens the menu and focuses the first enabled item.                                                                                                         |
| ArrowUp            | Trigger         | Opens the menu and focuses the last enabled item.                                                                                                          |
| ArrowDown, ArrowUp | Menu            | Moves focus to the next or previous enabled item, wrapping.                                                                                                |
| Home, End          | Menu            | Moves focus to the first or last enabled item.                                                                                                             |
| Enter, Space       | Menu item       | Runs `onSelect`, closes the menu and returns focus to the trigger.                                                                                         |
| Escape             | Menu            | Closes the menu and returns focus to the trigger. Ignored while a Modal opened over the menu is open, so the Modal alone closes.                           |
| Tab                | Menu or trigger | Closes the menu and lets focus move on. Ignored while a Modal opened over the menu is open, so the menu keeps its focused item for the Modal to return to. |     |

A click outside the trigger and menu closes the menu. While a Modal opened over the menu is open, a click inside that Modal is ignored, so the menu stays open. Disabled items are skipped by the arrow keys.

## Toast

`ToastProvider` supplies a queue, and `useToast()` returns `show` and `dismiss`. Mount the provider once above the screens that notify.

```tsx
;<ToastProvider>
  <App />
</ToastProvider>

const { show } = useToast()
show({ title: 'Saved', description: 'Changes are stored.', tone: 'success' })
```

`show(toast)` takes `{ title, description?, tone?, durationMs? }` and returns the toast id. `tone` is one of the shared `Tone` values, and defaults to `'neutral'`.

- Toasts render in a `section` labelled "Notifications", inside an `aria-live="polite"` list.
- A `danger` toast uses `role="alert"`. Every other tone uses `role="status"`.
- Each toast shows an icon for its tone and a screen-reader-only tone label before the title, so the tone is not conveyed by colour alone.
- `durationMs` defaults to 5000 ms. `Infinity` keeps the toast until it is dismissed.
- The dismiss button is labelled "Dismiss notification".
- At most 5 toasts are visible. A new toast beyond that drops the oldest.
- `useToast()` throws outside a `ToastProvider`.

Constants are exported from `Toast/constants.ts`: `DEFAULT_TOAST_DURATION_MS` (5000) and `MAX_VISIBLE_TOASTS` (5).

## Escape inside nested overlays

Escape closes only the topmost overlay:

- A `Dropdown` opened inside a `Modal` handles its own Escape and stops the event, so the modal stays open. A second Escape closes the modal.
- A `Modal` opened over an open `Dropdown` menu (the menu is outside the dialog) owns the Escape. The menu ignores it, so one Escape closes only the modal and the menu stays open. The check is `Dropdown/isModalOutside.ts`: any `aria-modal="true"` dialog that does not contain the menu.
- `Modal` ignores an Escape that a child already handled with `preventDefault()`. `SearchInput` does this while it has a value, so the first Escape clears the search and keeps the dialog open. With an empty search, Escape closes the dialog.
- A `Modal` (or `ConfirmDialog`) opened from inside another `Modal` is the topmost overlay. One Escape closes only that inner dialog, and the outer dialog keeps its state. Tab and Shift+Tab cycle inside the inner dialog only, so Cancel reaches Confirm. Closing the inner dialog returns focus to the element that opened it.
- Open overlays are tracked in a module-level stack (`Modal/overlayStack.ts`). Only the topmost entry handles Escape and Tab.
