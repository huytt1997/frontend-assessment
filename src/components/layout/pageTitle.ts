// Separator between the page heading and the app name in document.title.
const TITLE_SEPARATOR = ' · '

// The page's visible name: its trimmed h1 text, or the app name when there is none.
export function pageName(heading: string | null, appName: string): string {
  const trimmed = heading?.trim() ?? ''
  return trimmed === '' ? appName : trimmed
}

// document.title for a page. A missing or blank heading leaves just the app name.
export function pageTitle(heading: string | null, appName: string): string {
  const name = pageName(heading, appName)
  return name === appName ? appName : `${name}${TITLE_SEPARATOR}${appName}`
}
