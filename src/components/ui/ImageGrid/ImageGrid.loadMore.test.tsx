import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ImageGrid } from './ImageGrid'
import {
  FakeIntersectionObserver,
  latestIntersectionObserver,
  stubIntersectionObserver,
} from './intersectionObserverFake'

const items = [{ id: 'a', src: '/demo-images/sunset.svg', alt: 'Sunset' }]

describe('ImageGrid load more', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads more on intersection and button', async () => {
    stubIntersectionObserver()
    const user = userEvent.setup()
    const onLoadMore = vi.fn()
    render(<ImageGrid items={items} hasMore onLoadMore={onLoadMore} />)
    const sentinel = latestIntersectionObserver().observed[0]
    expect(sentinel).toBeDefined()

    act(() => {
      latestIntersectionObserver().fire(sentinel, true)
    })
    expect(onLoadMore).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalledTimes(2)
  })

  it('does not request another page while one is loading', () => {
    stubIntersectionObserver()
    const onLoadMore = vi.fn()
    render(
      <ImageGrid items={items} hasMore loadingMore onLoadMore={onLoadMore} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Load more' }))

    expect(onLoadMore).not.toHaveBeenCalled()
    expect(FakeIntersectionObserver.instances).toHaveLength(0)
  })

  it('hides load more when exhausted', () => {
    stubIntersectionObserver()
    render(<ImageGrid items={items} onLoadMore={vi.fn()} />)

    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
    expect(FakeIntersectionObserver.instances).toHaveLength(0)
  })
})
