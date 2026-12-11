import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Textarea } from './Textarea'

describe('Textarea', () => {
  it('labels, describes and marks invalid', () => {
    render(
      <Textarea
        label="Notes"
        description="Keep it short"
        error="Notes are required"
      />,
    )

    const textarea = screen.getByLabelText('Notes')
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveAccessibleDescription(
      'Keep it short Notes are required',
    )
    expect(screen.getByText('Notes are required')).toBeInTheDocument()
  })

  it('defaults to four rows', () => {
    render(<Textarea label="Notes" />)
    expect(screen.getByLabelText('Notes')).toHaveAttribute('rows', '4')
  })
})
