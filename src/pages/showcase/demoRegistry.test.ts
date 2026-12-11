import { describe, expect, it } from 'vitest'
import {
  collectDemos,
  demoIdFromPath,
  demoTitleFromPath,
  findDemo,
  isDemoModule,
} from './demoRegistry'

const GOOD_PATH = './demos/GoodDemo.tsx'
const GoodDemo = () => null

describe('demoRegistry', () => {
  it('derives ids and titles', () => {
    expect(demoIdFromPath('./demos/ConfirmDialogDemo.tsx')).toBe(
      'confirm-dialog',
    )
    expect(demoTitleFromPath('./demos/ConfirmDialogDemo.tsx')).toBe(
      'ConfirmDialog',
    )
    expect(demoIdFromPath('./demos/ButtonDemo.tsx')).toBe('button')
  })

  it('loads a demo through its importer', async () => {
    const [entry] = collectDemos({
      [GOOD_PATH]: async () => ({ default: GoodDemo }),
    })

    expect(entry.id).toBe('good')
    expect((await entry.load()).default).toBe(GoodDemo)
  })

  it('rejects a module without a component default export, naming the file', async () => {
    const entries = collectDemos({
      './demos/BrokenDemo.tsx': async () => ({ default: 'not a component' }),
      './demos/MissingDefaultDemo.tsx': async () => ({ other: () => null }),
    })
    const [broken, missing] = entries

    await expect(broken.load()).rejects.toThrow('./demos/BrokenDemo.tsx')
    await expect(missing.load()).rejects.toThrow(
      './demos/MissingDefaultDemo.tsx',
    )
  })

  it('propagates an importer failure so the caller can retry', async () => {
    const [entry] = collectDemos({
      [GOOD_PATH]: () => Promise.reject(new Error('chunk request failed')),
    })

    await expect(entry.load()).rejects.toThrow('chunk request failed')
  })

  it('sorts demos by title', () => {
    const entries = collectDemos({
      './demos/ZetaDemo.tsx': async () => ({ default: GoodDemo }),
      './demos/AlphaDemo.tsx': async () => ({ default: GoodDemo }),
    })

    expect(entries.map((entry) => entry.title)).toEqual(['Alpha', 'Zeta'])
  })

  it('accepts only objects with a function default export', () => {
    expect(isDemoModule(null)).toBe(false)
    expect(isDemoModule({ default: 'x' })).toBe(false)
    expect(isDemoModule({ default: () => null })).toBe(true)
  })

  it('finds demos by id', () => {
    expect(findDemo('confirm-dialog')?.title).toBe('ConfirmDialog')
    expect(findDemo('no-such-demo')).toBeUndefined()
  })
})
