import type { Page } from '@playwright/test'

// Collects console errors and uncaught page errors for one test. The caller asserts the list is empty.
export function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => {
    errors.push(error.message)
  })
  return errors
}
