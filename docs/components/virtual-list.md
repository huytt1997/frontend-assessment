# VirtualList

A windowed list under `src/components/ui/VirtualList/`. It mounts only the rows inside the viewport, plus an overscan margin, so a list of 10 000 or more rows stays responsive. Import it from the folder: `import { VirtualList } from '@/components/ui/VirtualList'`.

The showcase demo `src/pages/showcase/demos/VirtualListDemo.tsx` is a deletable example with 10 000 generated rows. It is served at `/components/virtual-list`.

No library is used. The windowing math is a pure function, `getVirtualRange`, in the same folder.

## Usage

```tsx
<VirtualList
  items={orders}
  itemHeight={40}
  height={320}
  label="Orders"
  getKey={(order) => order.id}
  renderItem={(order) => <OrderRow order={order} />}
/>
```

| Prop         | Type                                    | Default                 | Notes                                                                                                |
| ------------ | --------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `items`      | `readonly T[]`                          | required                | Shrinking the array is safe: the window is clamped to the new length.                                |
| `itemHeight` | `number` (px)                           | required                | Every row has this exact height. Rows are absolutely positioned at `translateY(index * itemHeight)`. |
| `height`     | `number` (px)                           | required                | Height of the scroll container (the viewport).                                                       |
| `renderItem` | `(item: T, index: number) => ReactNode` | required                | Render the row content. The row wrapper already has `role="listitem"` and the full height.           |
| `getKey`     | `(item: T, index: number) => string`    | required                | Must be stable per item. Index keys are not allowed, so row state cannot bleed across shifts.        |
| `overscan`   | `number`                                | `5`                     | Extra rows rendered above and below the viewport.                                                    |
| `label`      | `string`                                | required                | Accessible name of the list. Keyboard users reach it with Tab.                                       |
| `emptyState` | `ReactNode`                             | `EmptyState` "No items" | Shown when `items` is empty.                                                                         |
| `className`  | `string`                                | none                    | Added to the scroll container.                                                                       |

## Keyboard and accessibility

- The scroll container is `role="list"` with `tabIndex={0}`, so Tab focuses it and the native keys (arrow keys, PageUp, PageDown, Home, End) scroll it.
- Each row is `role="listitem"` with `aria-setsize` (the full item count) and `aria-posinset` (its 1-based position). Assistive tech therefore hears the real list size even though most rows are not in the DOM.
- The `tabIndex` line carries a reviewed, scoped `eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex`. It is the same exception `DataTable` records: a scrollable region must be keyboard reachable (WCAG 2.1.1).

## Limitations

- **Fixed row height only.** `itemHeight` must be the same for every row. Variable-height rows need a measurement pass, which is out of scope. If rows vary, do not use this component.
- **Only the window is in the DOM.** Browser find-in-page and screen-reader virtual cursors see only the mounted rows. The `aria-setsize` and `aria-posinset` attributes mitigate this for screen readers; find-in-page cannot be mitigated.
- **Scroll state re-renders on each scroll event.** It stores `scrollTop` in state. This is acceptable for a fixed-height list. Memoization is not added without a profiling result (performance §1).
- **No row-level focus management.** Focus stays on the scroll container. Rows are not focusable by default; add focusable content inside `renderItem` only when the row has its own action.

## When to use it

Use `VirtualList` for a long, uniform list (roughly 1 000 rows or more) where rendering every row is measurably slow. For a short list, or a table with sorting and paging, use `DataTable` (see `docs/components/data-table.md`) instead.
