# Hooks

Eight typed, tested hooks under `src/hooks/`. Each lives in its own file, with no barrel: import from the file directly, for example `import { useDebounce } from '@/hooks/useDebounce'`. Each example below is three lines or fewer.

## State

### `useDebounce(value, delayMs?)`

Returns the old value until `value` has stayed unchanged for `delayMs` (default `DEFAULT_DEBOUNCE_MS = 300`). Each change restarts the timer. The pending timer is cleared on unmount.

```ts
const debouncedQuery = useDebounce(query) // updates 300 ms after typing stops
```

### `useToggle(initial?)`

Returns `[value, toggle, setValue]`. `toggle` flips the value, and `setValue` sets it explicitly. `initial` defaults to `false`.

```ts
const [isOn, toggle, setOn] = useToggle(false)
```

### `useDisclosure(initial?)`

Returns `{ isOpen, open, close, toggle }` for dialogs, drawers and similar. The handlers keep the same identity across renders.

```ts
const { isOpen, open, close } = useDisclosure()
```

### `usePrevious(value)`

Returns `undefined` on the first render, then the last distinct value. A re-render with the same value keeps the previous one.

```ts
const previousCount = usePrevious(count)
```

## DOM

### `useClickOutside(refs, handler, options?)`

Calls `handler` with the `pointerdown` event when the target is outside every element behind `refs`. `refs` is a single `RefObject` or an array, so a portal can be included. Option `enabled` (default `true`) turns the listener on or off. A ref whose `current` is `null` does not count as containing the click.

```ts
useClickOutside(menuRef, () => close())
```

### `useMediaQuery(query)`

Returns whether `query` currently matches and updates on the media query's `change` event. It reads through `useSyncExternalStore`, and returns `false` when `window.matchMedia` is unavailable.

```ts
const isWide = useMediaQuery('(min-width: 768px)')
```

### `useOnKeyPress(keys, handler, options?)`

Calls `handler` with the keyboard event when `event.key` is one of `keys` (a string or an array). Options: `enabled` (default `true`), `target` (default `window`; pass `null` to listen to nothing), and `eventType` (`'keydown'` by default, or `'keyup'`).

```ts
useOnKeyPress('Escape', () => close())
```

## Storage

### `useLocalStorage(key, initialValue, options?)`

Returns `[value, setValue, removeValue]`, persisted as JSON under `key`. `setValue` accepts a value or an updater function. `removeValue` deletes the key and resets the value to `initialValue`. A `storage` event for the same key from another tab updates the value.

Stored data is untrusted:

- Corrupt JSON, or a value that the optional `validate` guard rejects, is discarded. The hook returns `initialValue` and warns with the key and error name, never the stored value.
- If `localStorage` throws (quota exceeded, private mode), the value stays in memory and the hook warns.
- Without a `validate` guard, the stored JSON is trusted to match `T`. Pass a guard for anything that is not written by this app.

Use this hook for non-sensitive data only. Tokens and session data do not belong in `localStorage` (security §4).

```ts
const isValidNumber = (value: unknown): value is number =>
  typeof value === 'number'
const [count, setCount] = useLocalStorage('count', 0, {
  validate: isValidNumber,
})
```

## Hooks documented elsewhere

These hooks ship with their feature and are documented there:

- `useIntersectionObserver`: [components/media.md](components/media.md), used by `ImageGrid` for infinite loading.
- `useHotkeys`: [shortcuts.md](shortcuts.md), keyboard shortcuts with input and modal guards.
- `useUploadQueue`: [components/upload.md](components/upload.md), the upload queue with concurrency, cancel and retry.
- `useZodForm`: [forms.md](forms.md), React Hook Form with a Zod schema.
