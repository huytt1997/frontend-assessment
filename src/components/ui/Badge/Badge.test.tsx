import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renders text with tone', () => {
    const tones = [
      'neutral',
      'primary',
      'success',
      'warning',
      'danger',
      'info',
    ] as const
    const toneClasses = tones.map((tone) => {
      const { unmount } = render(<Badge tone={tone}>Active</Badge>)
      const badge = screen.getByText('Active')
      expect(badge).toBeInstanceOf(HTMLSpanElement)
      const className = badge.className
      unmount()
      return className
    })

    expect(new Set(toneClasses).size).toBe(tones.length)
  })

  it('keeps its text as the content, not only its color', () => {
    render(<Badge tone="danger">Failed</Badge>)
    expect(screen.getByText('Failed')).toBeInTheDocument()
  })
})
