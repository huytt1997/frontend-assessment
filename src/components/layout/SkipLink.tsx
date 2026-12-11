import type { MouseEvent } from 'react'
import { MAIN_CONTENT_ID } from './layoutIds'

// First tab stop on every page. Visually hidden until it takes focus, then shown
// at the top-left. Activating it moves focus into <main>, past the header and nav.
export function SkipLink() {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const main = document.getElementById(MAIN_CONTENT_ID)
    if (main === null) return
    event.preventDefault()
    main.focus()
  }

  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      onClick={handleClick}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-md focus:outline-2 focus:outline-ring"
    >
      Skip to main content
    </a>
  )
}
