// True when an open aria-modal dialog is not an ancestor of `anchor`. Such a dialog
// was opened over the anchor from elsewhere (a portal) and owns Escape, so the anchor
// must not close on it. A dialog that contains the anchor is handled by the anchor.
export function isModalOutside(anchor: HTMLElement | null): boolean {
  const modals = document.querySelectorAll<HTMLElement>('[aria-modal="true"]')
  return Array.from(modals).some((modal) => !modal.contains(anchor))
}
