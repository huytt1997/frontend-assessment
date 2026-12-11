const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])
const EDITABLE_ANCESTOR_SELECTOR =
  '[contenteditable]:not([contenteditable="false"])'

// True when keys typed at `target` go into a field, so global shortcuts should wait.
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  if (EDITABLE_TAGS.has(target.tagName)) return true
  return target.closest(EDITABLE_ANCESTOR_SELECTOR) !== null
}
