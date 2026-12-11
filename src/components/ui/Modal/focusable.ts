// Elements a keyboard user can tab to. Anything with tabindex="-1" (a roving
// target or the dialog container itself) is excluded from the tab order.
const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable="true"]',
  '[tabindex]',
]

const NOT_ROVING = ':not([tabindex="-1"])'

const FOCUSABLE_SELECTOR = FOCUSABLE_SELECTORS.map(
  (selector) => `${selector}${NOT_ROVING}`,
).join(', ')

// Returns the tab stops inside `container`, in DOM order.
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
}
