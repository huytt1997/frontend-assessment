import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('defaults to type button', async () => {
    const { rerender } = render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'type',
      'button',
    )

    rerender(<Button type="submit">Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'type',
      'submit',
    )
  })

  it('applies variant and size', () => {
    const variants = [
      'primary',
      'secondary',
      'outline',
      'ghost',
      'danger',
    ] as const
    const variantClasses = variants.map((variant) => {
      const { unmount } = render(<Button variant={variant}>Go</Button>)
      const className = screen.getByRole('button', { name: 'Go' }).className
      unmount()
      return className
    })
    expect(new Set(variantClasses).size).toBe(variants.length)

    const sizes = ['sm', 'md', 'lg'] as const
    const sizeClasses = sizes.map((size) => {
      const { unmount } = render(<Button size={size}>Go</Button>)
      const className = screen.getByRole('button', { name: 'Go' }).className
      unmount()
      return className
    })
    expect(new Set(sizeClasses).size).toBe(sizes.length)
  })

  it('loading state blocks clicks and stays labelled', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelector('svg')).toBeInTheDocument()

    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('disabled blocks clicks', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )

    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('activates with keyboard', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    render(<Button onClick={onClick}>Save</Button>)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()

    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders icons hidden from AT', () => {
    render(
      <Button
        leftIcon={<svg data-testid="left-icon" />}
        rightIcon={<svg data-testid="right-icon" />}
      >
        Save
      </Button>,
    )

    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(
      screen.getByTestId('left-icon').closest('[aria-hidden="true"]'),
    ).not.toBeNull()
    expect(
      screen.getByTestId('right-icon').closest('[aria-hidden="true"]'),
    ).not.toBeNull()
  })
})
