# Overlays

Two hand-rolled overlay components under `src/components/ui/<Name>/`, Modal and Toast, built to the WAI-ARIA patterns. There is no headless-UI library. Each folder has its component, its tests and an `index.ts` with named exports.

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
  <p>Rename the project to continue.</p>
</Modal>
```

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

- `Modal` ignores an Escape that a child already handled with `preventDefault()`. `SearchInput` does this while it has a value, so the first Escape clears the search and keeps the dialog open. With an empty search, Escape closes the dialog.
- A `Modal` opened from inside another `Modal` is the topmost overlay. One Escape closes only that inner dialog, and the outer dialog keeps its state. Tab and Shift+Tab cycle inside the inner dialog only. Closing the inner dialog returns focus to the element that opened it.
- Open overlays are tracked in a module-level stack (`Modal/overlayStack.ts`). Only the topmost entry handles Escape and Tab.
