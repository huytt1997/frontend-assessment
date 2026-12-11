import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { getEnv } from '@/config/env'
import { MAIN_CONTENT_ID } from './layoutIds'
import { pageName, pageTitle } from './pageTitle'

// Renders only a visually hidden live region. After a client-side navigation it
// moves focus to <main>, sets document.title, and announces the new page name.
// The first render (page load) changes only the title, so focus is not stolen.
export function RouteFocusManager() {
  const { pathname } = useLocation()
  const announcerRef = useRef<HTMLDivElement>(null)
  // Last pathname this effect handled. Null means the first render.
  const lastPathname = useRef<string | null>(null)

  useEffect(() => {
    const { appName } = getEnv()
    const main = document.getElementById(MAIN_CONTENT_ID)
    const heading = main?.querySelector('h1')?.textContent ?? null
    document.title = pageTitle(heading, appName)

    const isNavigation =
      lastPathname.current !== null && lastPathname.current !== pathname
    lastPathname.current = pathname
    if (!isNavigation) return

    main?.focus()
    if (announcerRef.current !== null) {
      announcerRef.current.textContent = `Navigated to ${pageName(heading, appName)}`
    }
  }, [pathname])

  return (
    <div
      ref={announcerRef}
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    />
  )
}
