# UI primitives

Six reusable building blocks under `src/components/ui/<Name>/`. Each folder has a component file, its tests and an `index.ts` with named exports. Import from the folder, for example `import { Button } from '@/components/ui/Button'`.

Variants and sizes come from static class maps, keyed by the shared `Size` and `Tone` types in `@/types/ui`. Icons come from `lucide-react` and are hidden from assistive technology. The showcase demos under `src/pages/showcase/demos/` are deletable examples for these components.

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

## Skeleton

A decorative placeholder for content that is still loading. It is `aria-hidden`, so announce the loading state with a `Spinner` or a label next to it.

| Prop                          | Type                           | Default  | Notes                                             |
| ----------------------------- | ------------------------------ | -------- | ------------------------------------------------- |
| `shape`                       | `'rect' \| 'circle' \| 'text'` | `'rect'` | Fixed sizes; override the width with `className`. |
| `className`, native div props |                                |          | Passed through.                                   |

```tsx
<Skeleton shape="text" className="w-2/3" />
```

## Avatar

Shows the image when `src` loads. It falls back to initials when there is a name, or to a user icon when there is no name. A failed image falls back on its `error` event. A different `src` gets a new attempt.

| Prop        | Type                   | Default | Notes                                                                    |
| ----------- | ---------------------- | ------- | ------------------------------------------------------------------------ |
| `name`      | `string`               | none    | Used for the `alt` text and the `aria-label`, which default to `"User"`. |
| `src`       | `string`               | none    | Image URL.                                                               |
| `size`      | `'sm' \| 'md' \| 'lg'` | `'md'`  | Diameter and text size.                                                  |
| `className` | `string`               | none    | Added to the element.                                                    |

`getInitials(name)` (in `Avatar/getInitials.ts`) takes the first letter of the first and last words: `"Ada Lovelace"` becomes `"AL"`, and `"cher"` becomes `"C"`.

```tsx
<Avatar name="Ada Lovelace" src={user.photoUrl} />
```

## Card

A container with a flex column layout and a border. Compose it from the section parts.

| Component         | Element          | Notes                                                            |
| ----------------- | ---------------- | ---------------------------------------------------------------- |
| `Card`            | `div` by default | `as?: 'div' \| 'section' \| 'article'` changes the element only. |
| `CardHeader`      | `div`            | Title and description stack.                                     |
| `CardTitle`       | `h3` by default  | `as?: 'h2' \| 'h3' \| 'h4'` picks the heading level.             |
| `CardDescription` | `p`              | Muted text.                                                      |
| `CardContent`     | `div`            | Main body.                                                       |
| `CardFooter`      | `div`            | Actions in a row.                                                |

```tsx
<Card as="section" aria-labelledby="plan-title">
  <CardHeader>
    <CardTitle as="h2" id="plan-title">
      Starter plan
    </CardTitle>
  </CardHeader>
  <CardContent>Components, hooks and an API client.</CardContent>
</Card>
```

## Accessibility notes

- Every interactive primitive is a native element, so it is keyboard operable with no extra handlers.
- Focus is shown with the `ring` theme token through `focus-visible`.
- State is never shown by color alone: loading is a spinner plus unchanged text, and tones always come with text.
