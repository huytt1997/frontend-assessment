# Accessibility

The kit targets the web: semantic HTML first, WAI-ARIA only where HTML has no element for the pattern, and full keyboard operation for anything a pointer user can do. This page lists the keyboard conventions every interactive component follows, the focus rules of the app shell, and how page titles work. Component details live in `docs/components/`.

## Keyboard conventions

| Component   | Keys                             | Behaviour                                                                                                                        |
| ----------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Button      | Enter, Space                     | Native `<button>`: activates through the browser. Icon-only buttons need `aria-label`.                                           |
| Modal       | Tab, Shift+Tab                   | Focus is trapped while open. Focus moves in on open and returns to the opener on close.                                          |
| Modal       | Escape                           | Closes the dialog (see `docs/components/overlays.md`).                                                                           |
| Dropdown    | Enter, Space, ArrowDown, ArrowUp | Trigger opens the menu and focuses the first or last enabled item.                                                               |
| Dropdown    | ArrowDown, ArrowUp, Home, End    | Move focus through the menu items, wrapping at the ends.                                                                         |
| Dropdown    | Escape                           | Closes the menu and returns focus to the trigger. Ignored while a Modal opened over the menu is open, so the Modal alone closes. |
| Tabs        | ArrowLeft, ArrowRight            | Move focus and select the tab (automatic activation). Only the selected tab is in the Tab order.                                 |
| Tabs        | Home, End                        | Select the first or last enabled tab.                                                                                            |
| RadioGroup  | Tab, arrow keys                  | Tab enters the group. Arrow keys move and select, from the native radio inputs.                                                  |
| SearchInput | Escape                           | Clears a non-empty value and keeps focus in the input. A Modal containing it stays open.                                         |
| Pagination  | Tab, Enter, Space                | Numbered controls are buttons or links. Previous and Next are disabled at the ends.                                              |
| MobileNav   | Enter, Space                     | The Menu button toggles the panel. Its `aria-expanded` reflects the state.                                                       |
| MobileNav   | Escape                           | Closes the open panel and returns focus to the Menu button. Ignored while a Modal is open above it, so the Modal alone closes.   |
| SkipLink    | Tab, then Enter                  | The first Tab stop on every page. Enter moves focus to `<main>`, past the header and nav.                                        |

A pointer click on a link in the mobile panel closes the panel. So does any route change, including browser back and forward.

## Focus rules in the app shell

- **Skip link.** `SkipLink` is the first focusable element. It is visually hidden until it takes focus, then appears at the top-left. Its target is `<main id="main-content" tabIndex={-1}>`.
- **Route changes.** After a client-side navigation, `RouteFocusManager` moves focus to `<main>`, so a screen reader starts reading the new page. Focus lands on `<main>` itself, which has no visible outline (`focus:outline-none`), because the focus target is a container, not a control.
- **Initial load.** The first render never moves focus. Only later navigations do, so a page load does not interrupt a screen reader.
- **Announcement.** After a navigation, a visually hidden `aria-live="polite"` region reads `Navigated to {page name}`.
- **Mobile panel is a disclosure, not a modal.** It does not trap focus or lock page scrolling. Tab can leave the open panel and reach the page, which is the intended behaviour for a navigation menu. Use `Modal` when focus must stay inside.

## Never convey state by colour alone

Pair every colour cue with text, an icon, or a shape:

- The active nav link is bold and underlined, as well as in the primary colour (`MainNav`, `MobileNav`).
- Field errors are shown as text, linked to the field with `aria-describedby`.
- Expanded and selected state is exposed through `aria-expanded`, `aria-current` or `aria-selected`, not only through a colour change.

## Page titles

`RouteFocusManager` sets `document.title` from the page itself, so a page needs no extra code beyond its heading:

1. Render one `PageHeader` (or any single `<h1>`) inside the page. The manager reads the first `h1` inside `<main id="main-content">`.
2. The title becomes `{heading} · {app name}`, with the heading trimmed.
3. A page without an `h1` gets the app name alone. The 404 page has its own `h1`, so its title is `Page not found · {app name}`.

The title is also set on the first page load, not only after navigation. The route error page renders outside `AppLayout`, so it does not update the title. It keeps the title of the last page shown.

## Adding a page

- Start the page with `PageHeader` so it has exactly one `h1`. Do not add a second `h1`.
- Put any interactive control in the page through the `ui/` components, so it inherits the keyboard conventions above.
- Do not move focus on mount. The route focus manager already handles navigation focus.

## Verification

- `pnpm lint` runs `eslint-plugin-jsx-a11y` on every TSX file.
- `src/components/layout/*.test.tsx` covers the toggle, Escape, link and route-change behaviour, the skip link, and focus and title on navigation.
- `e2e/accessibility.spec.ts` covers the mobile and desktop navigation at 375px and 1280px, the skip link, and a keyboard-only walkthrough that ends with Escape returning focus to a Dropdown trigger. Run it with `pnpm test:e2e`.
