# Utilities

Pure, typed helpers under `src/lib/`. Import each group from its folder's `index.ts`, for example `import { formatDate } from '@/lib/format'`. Every formatter shares the placeholder `'—'` for input it cannot format; none of them throw on bad data, except where noted.

## Formatting (`@/lib/format`)

### `formatDate(value, options?)`

`value` is a `Date`, an ISO string or epoch milliseconds. Output uses `dateStyle: 'medium'`. Options: `locale` (default `'en-US'`), `timeZone` (default: the runtime zone).

```ts
formatDate('2026-03-05T12:00:00Z', { timeZone: 'UTC' }) // 'Mar 5, 2026'
```

Invalid input (`'nope'`, `NaN`, an invalid `Date`) returns `'—'`.

### `formatDateTime(value, options?)`

Same inputs and options as `formatDate`, with `timeStyle: 'short'`.

```ts
formatDateTime('2026-03-05T12:00:00Z', { timeZone: 'UTC' }) // 'Mar 5, 2026, 12:00 PM' (Intl may use a narrow no-break space before PM)
```

### `formatFileSize(bytes, options?)`

Binary units (1 KB = 1024 B) with units `B KB MB GB TB`. Option `decimals` (default `1`); trailing `.0` is dropped. Values below 1024 print as whole bytes. Rounding that reaches the next unit moves up (`1048575` prints `'1 MB'`). Negative, `NaN` and infinite values return `'—'`.

```ts
formatFileSize(1536) // '1.5 KB'
```

### `formatCurrency(amount, options?)`

Options: `currency` (default `'USD'`), `locale` (default `'en-US'`). Non-finite amounts return `'—'`. An invalid currency code or locale throws, because that is a programming error.

```ts
formatCurrency(1234.5) // '$1,234.50'
formatCurrency(1234.5, { currency: 'EUR', locale: 'de-DE' }) // '1.234,50 €'
```

### `truncateText(text, maxLength, ellipsis?)`

Truncates to at most `maxLength` UTF-16 code units, ellipsis included. The default ellipsis is `'…'`. Text within the limit is returned unchanged. `maxLength <= 0` returns `''`. When `maxLength` is no longer than the ellipsis, the result is `text.slice(0, maxLength)` with no ellipsis. Surrogate pairs (some emoji) can be split.

```ts
truncateText('Hello world', 8) // 'Hello w…'
```

### Constants

`DEFAULT_LOCALE` (`'en-US'`), `DEFAULT_CURRENCY` (`'USD'`), `INVALID_PLACEHOLDER` (`'—'`).

## Files (`@/lib/file`)

### `getFileExtension(name)`

Returns the lowercase extension without its dot. Dotfiles (`'.gitignore'`), names with no dot, and names ending in a dot return `''`. Only the last extension counts (`'a.tar.gz'` gives `'gz'`).

```ts
getFileExtension('Photo.JPG') // 'jpg'
```

### `getFileType(input)`

`input` is a `File`, an object `{ name, type? }`, or a string. A string is treated as a file name, so only its extension is used. Objects use their MIME type first, then fall back to the extension. The result is a `FileCategory`: `'image' | 'video' | 'audio' | 'pdf' | 'document' | 'spreadsheet' | 'archive' | 'text' | 'other'`.

```ts
getFileType({ name: 'data.bin', type: 'image/png' }) // 'image'
getFileType('sheet.xlsx') // 'spreadsheet'
```

### `validateFile(file, rules)`

`rules` is `{ maxSizeBytes?, acceptedTypes? }`. Entries in `acceptedTypes` can be an exact MIME type (`'image/png'`), a wildcard (`'image/*'`, which does not match `'imagex/foo'`), or an extension (`'.pdf'`). A missing or empty list accepts any type.

Result: `{ ok: true }` or `{ ok: false, reason, message }`, where `reason` is `'empty' | 'invalid-type' | 'too-large'`. The checks run in that order. A size equal to `maxSizeBytes` is valid. The message for `too-large` uses `formatFileSize`.

```ts
validateFile(file, { maxSizeBytes: 5 * 1024 ** 2, acceptedTypes: ['image/*'] })
```

### `createObjectUrl(blob)` and `revokeObjectUrl(url)`

Thin wrappers over `URL.createObjectURL` and `URL.revokeObjectURL`. `revokeObjectUrl` ignores anything that is not a `blob:` URL.

### `downloadFile(source, filename)`

Starts a browser download. A `Blob` gets a temporary object URL, which is revoked on the next macrotask after the click. A string is used as the URL as-is and is never revoked, so a caller-supplied `blob:` string stays the caller's responsibility.

```ts
downloadFile(new Blob(['a,b'], { type: 'text/csv' }), 'a.csv')
downloadFile('https://example.com/y.pdf', 'y.pdf')
```

## Collections (`@/lib/data`)

### `groupBy(items, getKey)`

Returns `Record<K, T[]>`, grouping by the key from `getKey` and keeping input order inside each group. An empty array returns `{}`. Only keys that occur are present; the `Record` type describes all of `K`, so index only with keys you produce. Keys are stored on a null-prototype object, so `'__proto__'` is an ordinary key.

```ts
groupBy([{ kind: 'a' }, { kind: 'b' }, { kind: 'a' }], (x) => x.kind)
// { a: [{ kind: 'a' }, { kind: 'a' }], b: [{ kind: 'b' }] }
```

### `sortBy(items, getValue, direction?)`

Returns a new sorted array and never mutates `items`. `direction` is `'asc'` (default) or `'desc'`. The sort is stable. Values can be numbers, strings (compared with `Intl.Collator` in numeric mode, so `'item2'` sorts before `'item10'`), or `Date`s. `null` and `undefined` sort last in both directions.

```ts
sortBy(rows, (row) => row.createdAt, 'desc')
```

### `uniqueBy(items, getKey)`

Keeps the first item for each key and preserves order. Returns `[]` for empty input.

```ts
uniqueBy(
  [
    { id: 1, n: 'a' },
    { id: 1, n: 'b' },
  ],
  (x) => x.id,
)
// [{ id: 1, n: 'a' }]
```

## Class names (`@/lib/cn`)

`cn(...inputs)` joins strings, arrays, and `{ className: boolean }` maps into one space-separated string, dropping falsy values.

```ts
cn('btn', ['px-2', { 'font-bold': true, hidden: false }]) // 'btn px-2 font-bold'
```

Limitation: `cn` does not resolve conflicting Tailwind utilities (there is no `tailwind-merge`). If `cn('p-2', 'p-4')` is used, both classes are kept and the CSS order decides the winner. Components expose variants instead of overriding classes through a `className` prop.
