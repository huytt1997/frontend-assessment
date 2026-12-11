# Hooks

Eight typed, tested hooks under `src/hooks/`. Each lives in its own file, with no barrel: import from the file directly, for example `import { useDebounce } from '@/hooks/useDebounce'`. Each example below is three lines or fewer.

## State

### `useDebounce(value, delayMs?)`

Returns the old value until `value` has stayed unchanged for `delayMs` (default `DEFAULT_DEBOUNCE_MS = 300`). Each change restarts the timer. The pending timer is cleared on unmount.

```ts
const debouncedQuery = useDebounce(query) // updates 300 ms after typing stops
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

### `useOnKeyPress(keys, handler, options?)`

Calls `handler` with the keyboard event when `event.key` is one of `keys` (a string or an array). Options: `enabled` (default `true`), `target` (default `window`; pass `null` to listen to nothing), and `eventType` (`'keydown'` by default, or `'keyup'`).

```ts
useOnKeyPress('Escape', () => close())
```

## Hooks documented elsewhere

These hooks ship with their feature and are documented there:

- `useHotkeys`: [shortcuts.md](shortcuts.md), keyboard shortcuts with input and modal guards.
