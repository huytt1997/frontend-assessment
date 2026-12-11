import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'
import { CardContent } from './CardContent'
import { CardDescription } from './CardDescription'
import { CardFooter } from './CardFooter'
import { CardHeader } from './CardHeader'
import { CardTitle } from './CardTitle'

describe('Card', () => {
  it('composes sections', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Starter plan</CardTitle>
          <CardDescription>Everything you need to begin.</CardDescription>
        </CardHeader>
        <CardContent>Body text</CardContent>
        <CardFooter>
          <button type="button">Choose</button>
        </CardFooter>
      </Card>,
    )

    expect(
      screen.getByRole('heading', { level: 3, name: 'Starter plan' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Everything you need to begin.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Body text')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Choose' })).toBeInTheDocument()
  })

  it('supports semantic element override', () => {
    const { container, unmount } = render(<Card as="section">Section</Card>)
    expect(container.firstElementChild?.tagName).toBe('SECTION')
    unmount()

    render(<Card as="article">Article</Card>)
    expect(screen.getByRole('article')).toHaveTextContent('Article')
  })

  it('lets CardTitle choose its heading level', () => {
    render(<CardTitle as="h2">Billing</CardTitle>)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Billing' }),
    ).toBeInTheDocument()
  })
})
