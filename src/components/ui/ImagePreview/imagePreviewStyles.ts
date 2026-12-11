// Static lookup so Tailwind sees each class as a literal. Zoom scales from the top-left
// corner, so the enlarged image scrolls down and to the right inside its scroll container.
export const zoomClasses = {
  fit: '',
  zoomed: 'origin-top-left scale-200',
} as const
