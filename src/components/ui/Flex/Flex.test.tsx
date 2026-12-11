import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Flex } from './Flex'

describe('Flex', () => {
  it('maps flex props to classes', () => {
    const { unmount } = render(
      <Flex direction="column" align="center" justify="between" wrap gap={2}>
        Mapped
      </Flex>,
    )
    expect(screen.getByText('Mapped')).toHaveClass(
      'flex',
      'flex-col',
      'items-center',
      'justify-between',
      'flex-wrap',
      'gap-2',
    )
    unmount()

    render(<Flex>Defaults</Flex>)
    expect(screen.getByText('Defaults')).toHaveClass('flex-row', 'gap-4')
    expect(screen.getByText('Defaults')).not.toHaveClass('flex-wrap')
  })
})
