import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Container } from './Container'

describe('Container', () => {
  it('applies size and padding classes', () => {
    const { unmount } = render(<Container>Body</Container>)
    expect(screen.getByText('Body')).toHaveClass('mx-auto', 'px-4', 'max-w-7xl')
    unmount()

    render(<Container size="sm">Narrow</Container>)
    expect(screen.getByText('Narrow')).toHaveClass('max-w-md')
  })

  it('removes the width cap for full size and keeps className', () => {
    render(
      <Container size="full" className="custom-wrap">
        Wide
      </Container>,
    )
    expect(screen.getByText('Wide')).toHaveClass('max-w-none', 'custom-wrap')
  })

  it('renders the requested semantic element', () => {
    render(<Container as="main">Page</Container>)
    expect(screen.getByRole('main')).toHaveTextContent('Page')
  })
})
