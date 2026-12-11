# Navigation

Three navigation components under `src/components/ui/<Name>/`, built to the WAI-ARIA patterns (tabs) and to plain semantic HTML (pagination, breadcrumb). Each folder has its component, its tests and an `index.ts` with named exports. The showcase demos in `src/pages/showcase/demos/` (`TabsDemo`, `PaginationDemo`, `BreadcrumbDemo`) are deletable examples, not part of the API.

## Tabs

A `tablist` (labelled by `label`) of `tab` buttons, with one visible `tabpanel` for the selected tab. Activation is automatic: moving focus with the arrow keys selects the tab.

| Prop            | Type                      | Default           | Notes                                                |
| --------------- | ------------------------- | ----------------- | ---------------------------------------------------- |
| `label`         | `string`                  | required          | Becomes the accessible name of the tablist.          |
| `items`         | `readonly TabItem[]`      | required          | `TabItem` is `{ value, label, content, disabled? }`. |
| `value`         | `string`                  | none              | Controlled selection. Pair it with `onValueChange`.  |
| `defaultValue`  | `string`                  | first enabled tab | Uncontrolled initial selection.                      |
| `onValueChange` | `(value: string) => void` | none              | Called when the user selects a tab, in both modes.   |

- The selected tab has `aria-selected="true"` and `tabIndex` 0. Other tabs have `tabIndex` -1, so Tab moves in and out of the tablist in one stop.
- `ArrowRight` and `ArrowLeft` move to the next or previous enabled tab and wrap at the ends. `Home` and `End` go to the first and last enabled tab.
- Disabled tabs are skipped by the keyboard and ignore clicks.
- If the selected value is missing or disabled (for example, after `items` changes), the first enabled tab is shown.
- Tab ids come from `useId`, so several `Tabs` on one screen do not collide.

## Pagination

A `nav` labelled "Pagination" with Previous, numbered page buttons and Next. Only the page numbers needed are shown, with ellipses for hidden ranges.

| Prop           | Type                     | Default        | Notes                                                                   |
| -------------- | ------------------------ | -------------- | ----------------------------------------------------------------------- |
| `page`         | `number`                 | required       | Current page, 1-based. A value past the end is clamped into range.      |
| `pageCount`    | `number`                 | required       | Renders nothing when `pageCount` is 1 or less.                          |
| `onPageChange` | `(page: number) => void` | required       | Called with the requested page. Clicking the current page does nothing. |
| `siblingCount` | `number`                 | `1`            | Page numbers shown on each side of the current page.                    |
| `label`        | `string`                 | `"Pagination"` | Accessible name of the nav.                                             |

- The current page button has `aria-current="page"`.
- Previous is disabled on the first page and Next on the last page.
- An ellipsis is plain text with a screen-reader-only "More pages" label. It is not a control.
- `getPaginationRange(page, pageCount, siblingCount)` is exported as a pure function. It returns page numbers and `'ellipsis'` markers, always with the first and last page.

## Breadcrumb

A `nav` labelled "Breadcrumb" containing an ordered list of location links.

| Prop    | Type                        | Default  | Notes                                                 |
| ------- | --------------------------- | -------- | ----------------------------------------------------- |
| `items` | `readonly BreadcrumbItem[]` | required | `BreadcrumbItem` is `{ label: string; to?: string }`. |

- Items with `to` are router links (`Link` from `react-router`). Items without `to` are plain text.
- The last item is the current page: plain text with `aria-current="page"`, never a link, even when it has a `to`.
- Separators are decorative chevrons with `aria-hidden="true"`.
- Renders nothing for an empty `items` array. It needs a router context, such as `BrowserRouter` in the app or `MemoryRouter` in tests.
