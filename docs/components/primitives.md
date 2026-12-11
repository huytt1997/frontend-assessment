# UI primitives

Three reusable building blocks under `src/components/ui/<Name>/`: Button, Spinner and Badge. Each folder has a component file, its tests and an `index.ts` with named exports. Import from the folder, for example `import { Button } from '@/components/ui/Button'`.

Variants and sizes come from static class maps, keyed by the shared `Size` and `Tone` types in `@/types/ui`. Icons come from `lucide-react` and are hidden from assistive technology.

## Button

A native `<button>`. It defaults to `type="button"`, so it does not submit a surrounding form unless you ask it to.

| Prop                                      | Type                                                           | Default     | Notes                                                                                                                             |
| ----------------------------------------- | -------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `variant`                                 | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'primary'` | Colors come from theme tokens.                                                                                                    |
| `size`                                    | `'sm' \| 'md' \| 'lg'`                                         | `'md'`      | Height, padding and text size.                                                                                                    |
| `loading`                                 | `boolean`                                                      | `false`     | Disables the button, sets `aria-busy="true"`, and shows a spinner in place of `leftIcon`. The label stays in the accessible name. |
| `leftIcon`                                | `ReactNode`                                                    | none        | Decorative; wrapped in an `aria-hidden` span.                                                                                     |
| `rightIcon`                               | `ReactNode`                                                    | none        | Decorative; hidden while `loading`.                                                                                               |
| `fullWidth`                               | `boolean`                                                      | `false`     | Adds `w-full`.                                                                                                                    |
| `disabled`, `type`, `onClick`, `ref`, ... | native button props                                            |             | Passed through.                                                                                                                   |

```tsx
<Button variant="outline" leftIcon={<Download />} loading={isSaving}>
  Export
</Button>
```

Icon-only buttons have no text child, so pass `aria-label`:

```tsx
<Button aria-label="Delete item" variant="danger">
  <Trash2 aria-hidden="true" />
</Button>
```

## Spinner

A `role="status"` region with a visually hidden label. The animated glyph is `aria-hidden`. The animation is disabled for users who prefer reduced motion.

| Prop        | Type                   | Default     | Notes                            |
| ----------- | ---------------------- | ----------- | -------------------------------- |
| `size`      | `'sm' \| 'md' \| 'lg'` | `'md'`      | Glyph size.                      |
| `label`     | `string`               | `'Loading'` | Announced text, visually hidden. |
| `className` | `string`               | none        | Added to the wrapper.            |

`SpinnerGlyph` (same folder) renders only the icon. `Button` uses it so no status region sits inside the button's name.

```tsx
<Spinner size="sm" label="Saving changes" />
```

## Badge

A `<span>` with a tone. The text is the content, so the tone is never the only signal.

| Prop                           | Type                                                                              | Default     | Notes                             |
| ------------------------------ | --------------------------------------------------------------------------------- | ----------- | --------------------------------- |
| `tone`                         | `Tone` (`'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'`) | `'neutral'` | Background, text and border tone. |
| `size`                         | `'sm' \| 'md'`                                                                    | `'md'`      | Padding and text size.            |
| `className`, native span props |                                                                                   |             | Passed through.                   |

```tsx
<Badge tone="success">Active</Badge>
```

## Accessibility notes

- Every interactive primitive is a native element, so it is keyboard operable with no extra handlers.
- Focus is shown with the `ring` theme token through `focus-visible`.
- State is never shown by color alone: loading is a spinner plus unchanged text, and tones always come with text.
