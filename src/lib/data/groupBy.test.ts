import { describe, expect, it } from 'vitest'
import { groupBy } from './groupBy'

type Item = { kind: string; n: number }

describe('groupBy', () => {
  it('groups preserving order', () => {
    const items: Item[] = [
      { kind: 'a', n: 1 },
      { kind: 'b', n: 2 },
      { kind: 'a', n: 3 },
    ]
    expect(groupBy(items, (item) => item.kind)).toEqual({
      a: [
        { kind: 'a', n: 1 },
        { kind: 'a', n: 3 },
      ],
      b: [{ kind: 'b', n: 2 }],
    })
  })

  it('returns empty object for empty input', () => {
    expect(groupBy([] as Item[], (item) => item.kind)).toEqual({})
  })

  it('treats "__proto__" as an ordinary key', () => {
    const items: Item[] = [{ kind: '__proto__', n: 1 }]
    const grouped = groupBy(items, (item) => item.kind)
    expect(Object.keys(grouped)).toEqual(['__proto__'])
    expect(grouped['__proto__']).toEqual([{ kind: '__proto__', n: 1 }])
  })
})
