import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tabs } from './Tabs'
import { buildTabItems } from './tabsFixtures'

describe('Tabs', () => {
  it('renders accessible tabs', () => {
    render(<Tabs label="Account sections" items={buildTabItems()} />)

    const tablist = screen.getByRole('tablist', { name: 'Account sections' })
    expect(within(tablist).getAllByRole('tab')).toHaveLength(3)

    const overview = screen.getByRole('tab', { name: 'Overview' })
    const activity = screen.getByRole('tab', { name: 'Activity' })
    expect(overview).toHaveAttribute('aria-selected', 'true')
    expect(overview).toHaveAttribute('tabindex', '0')
    expect(activity).toHaveAttribute('aria-selected', 'false')
    expect(activity).toHaveAttribute('tabindex', '-1')

    const panel = screen.getByRole('tabpanel')
    expect(panel).toHaveTextContent('Overview content')
    expect(panel).toHaveAttribute('aria-labelledby', overview.id)
    expect(overview).toHaveAttribute('aria-controls', panel.id)
  })

  it('keyboard navigation activates tabs', async () => {
    const user = userEvent.setup()
    render(<Tabs label="Account sections" items={buildTabItems()} />)

    const overview = screen.getByRole('tab', { name: 'Overview' })
    const activity = screen.getByRole('tab', { name: 'Activity' })
    overview.focus()

    await user.keyboard('{ArrowRight}')
    expect(activity).toHaveFocus()
    expect(activity).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Activity content')

    await user.keyboard('{Home}')
    expect(overview).toHaveFocus()
    expect(overview).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{End}')
    expect(activity).toHaveFocus()
    expect(activity).toHaveAttribute('aria-selected', 'true')
  })

  it('skips disabled tabs', async () => {
    const user = userEvent.setup()
    render(<Tabs label="Account sections" items={buildTabItems()} />)

    const overview = screen.getByRole('tab', { name: 'Overview' })
    const activity = screen.getByRole('tab', { name: 'Activity' })
    activity.focus()

    // Settings is disabled: ArrowRight from Activity wraps to Overview.
    await user.keyboard('{ArrowRight}')
    expect(overview).toHaveFocus()

    // ArrowLeft from Overview wraps backwards, again skipping Settings.
    await user.keyboard('{ArrowLeft}')
    expect(activity).toHaveFocus()
  })

  it('click activates an enabled tab and ignores a disabled one', async () => {
    const user = userEvent.setup()
    render(<Tabs label="Account sections" items={buildTabItems()} />)

    await user.click(screen.getByRole('tab', { name: 'Settings' }))
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await user.click(screen.getByRole('tab', { name: 'Activity' }))
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Activity content')
  })
})
