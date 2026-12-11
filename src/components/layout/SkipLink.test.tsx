import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SkipLink } from './SkipLink'
import { MAIN_CONTENT_ID } from './layoutIds'

function renderShell() {
  render(
    <>
      <SkipLink />
      <header>
        <button type="button">Header action</button>
      </header>
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        <p>Page body</p>
      </main>
    </>,
  )
  return userEvent.setup()
}

describe('SkipLink', () => {
  it('first tab stop moves focus to main', async () => {
    const user = renderShell()

    await user.tab()
    const skipLink = screen.getByRole('link', {
      name: 'Skip to main content',
    })
    expect(skipLink).toHaveFocus()
    expect(skipLink).toHaveAttribute('href', `#${MAIN_CONTENT_ID}`)

    await user.keyboard('{Enter}')

    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('moves focus to main on click', async () => {
    const user = renderShell()

    await user.click(screen.getByRole('link', { name: 'Skip to main content' }))

    expect(screen.getByRole('main')).toHaveFocus()
  })
})
