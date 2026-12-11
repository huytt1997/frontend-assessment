import { describe, expect, it } from 'vitest'
import {
  uploadQueueReducer,
  type UploadAction,
  type UploadItem,
} from './uploadQueueReducer'

const file = new File(['x'], 'x.bin')
const item = (id: string): UploadItem => ({
  id,
  file,
  status: 'queued',
  progress: 0,
})

function apply(items: UploadItem[], actions: UploadAction[]) {
  return actions.reduce(uploadQueueReducer, items)
}

const statusOf = (items: UploadItem[], id: string) =>
  items.find((candidate) => candidate.id === id)

describe('uploadQueueReducer', () => {
  it('transitions through every status', () => {
    let items = apply([], [{ type: 'added', items: [item('a')] }])
    expect(statusOf(items, 'a')?.status).toBe('queued')

    items = apply(items, [{ type: 'started', id: 'a' }])
    expect(statusOf(items, 'a')?.status).toBe('uploading')

    items = apply(items, [{ type: 'progressed', id: 'a', fraction: 0.5 }])
    expect(statusOf(items, 'a')?.progress).toBe(0.5)

    items = apply(items, [{ type: 'succeeded', id: 'a' }])
    expect(statusOf(items, 'a')).toMatchObject({
      status: 'success',
      progress: 1,
    })

    items = apply(items, [
      { type: 'added', items: [item('b')] },
      { type: 'started', id: 'b' },
      { type: 'failed', id: 'b', error: 'Network down.' },
    ])
    items = apply(items, [{ type: 'retried', id: 'b' }])
    expect(statusOf(items, 'b')).toMatchObject({
      status: 'queued',
      progress: 0,
    })

    items = apply(items, [
      { type: 'started', id: 'b' },
      { type: 'failed', id: 'b', error: 'Network down.' },
    ])
    expect(statusOf(items, 'b')).toMatchObject({
      status: 'error',
      error: 'Network down.',
    })

    items = apply(items, [{ type: 'retried', id: 'b' }])
    expect(statusOf(items, 'b')?.error).toBeUndefined()

    items = apply(items, [
      { type: 'started', id: 'b' },
      { type: 'canceled', id: 'b' },
    ])
    expect(statusOf(items, 'b')?.status).toBe('canceled')
  })

  it('clamps progress to the range [0, 1]', () => {
    let items = apply([item('a')], [{ type: 'started', id: 'a' }])
    items = apply(items, [{ type: 'progressed', id: 'a', fraction: -0.5 }])
    expect(statusOf(items, 'a')?.progress).toBe(0)
    items = apply(items, [{ type: 'progressed', id: 'a', fraction: 1.7 }])
    expect(statusOf(items, 'a')?.progress).toBe(1)
  })

  it('ignores progress for an item that is not uploading', () => {
    const items = apply(
      [item('a')],
      [{ type: 'progressed', id: 'a', fraction: 0.4 }],
    )
    expect(statusOf(items, 'a')).toMatchObject({
      status: 'queued',
      progress: 0,
    })

    const canceled = apply(items, [
      { type: 'canceled', id: 'a' },
      { type: 'progressed', id: 'a', fraction: 0.9 },
    ])
    expect(statusOf(canceled, 'a')).toMatchObject({
      status: 'canceled',
      progress: 0,
    })
  })

  it('ignores actions on unknown ids and returns the same list', () => {
    const items = [item('a')]
    const actions: UploadAction[] = [
      { type: 'started', id: 'missing' },
      { type: 'progressed', id: 'missing', fraction: 0.5 },
      { type: 'succeeded', id: 'missing' },
      { type: 'failed', id: 'missing', error: 'x' },
      { type: 'canceled', id: 'missing' },
      { type: 'retried', id: 'missing' },
      { type: 'removed', id: 'missing' },
    ]
    for (const action of actions) {
      expect(uploadQueueReducer(items, action)).toBe(items)
    }
  })

  it('removes only finished items', () => {
    const items = apply(
      [item('a'), item('b')],
      [
        { type: 'started', id: 'a' },
        { type: 'succeeded', id: 'a' },
        { type: 'started', id: 'b' },
      ],
    )
    const after = apply(items, [
      { type: 'removed', id: 'a' },
      { type: 'removed', id: 'b' },
    ])
    expect(after.map((candidate) => candidate.id)).toEqual(['b'])
  })
})
