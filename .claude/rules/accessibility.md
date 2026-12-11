# Accessibility

Source: foundational rules, accessibility §1, rewritten as directives. Nothing dropped; overlaps noted inline.

## Accessible Interfaces [accessibility §1]
- Rule: Make every interactive interface usable via assistive technology and non-pointer input, not only via mouse, touch, and sighted visual scanning.
- Applies: Conditional on platform. Apply the branch matching the target platform(s); a cross-platform project applies both.
  - Web branch (active in this repo): semantic HTML elements, ARIA attributes, and keyboard interaction conventions.
  - Native branch (iOS/Android; not active in this repo, web-only): use the platform's native accessibility APIs (e.g. accessibility labels, roles, and traits) instead, because ARIA has no meaning there. Not active in this repo: web-only. Applies if a native target is added (see component-design §4, the platform divergence rule).
- Do:
  - Use the semantic element or role appropriate to the platform for interactive elements: a real button or link element, or its native-platform equivalent, not a generically styled element with only a tap or click handler attached.
  - Give every interactive element a programmatically readable label.
  - Manage focus explicitly for dynamic content: opening a dialog or overlay moves focus into it; closing it returns focus to the triggering element.
  - On web, support full keyboard operation for anything a pointer user can do: a sensible tab order, Enter or Space to activate, and Escape to dismiss.
  - Never convey state through color alone. Pair it with text or an icon.
- Avoid: A clickable generic element (e.g. a `div` or `View`) with no semantic role or accessible label; a modal or overlay that does not trap or return focus; an icon-only control with no accessible name; relying on color alone to signal success, error, or selected state.
- Verify: Every interactive element is reachable and operable via keyboard alone (web) or a screen reader (web or native). Automated accessibility linting (e.g. a JSX accessibility lint plugin, or the platform's equivalent) reports no violations on changed components. This repo: `eslint-plugin-jsx-a11y` (recommended set) runs on every TSX file through `pnpm lint` (G1 partly closed by 01-foundation). Also run a keyboard-only walk-through of changed interactive elements.
- Exceptions: Purely decorative elements (background images, spacing elements) are correctly exempted via a hidden-from-assistive-technology marker rather than being given a false accessible role.
