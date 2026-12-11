import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Stack } from './Stack'

describe('Stack', () => {
  it('stacks with gap', () => {
    const { unmount } = render(<Stack gap={6}>Column</Stack>)
    expect(screen.getByText('Column')).toHaveClass('flex', 'flex-col', 'gap-6')
    unmount()

    render(<Stack>Default</Stack>)
    expect(screen.getByText('Default')).toHaveClass('gap-4')
  })

  it('renders semantic element', () => {
    render(
      <Stack as="ul" gap={2}>
        <li>First</li>
        <li>Second</li>
      </Stack>,
    )
    expect(screen.getByRole('list')).toHaveClass('gap-2')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
