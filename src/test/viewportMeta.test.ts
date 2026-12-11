// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Touch pinch-zoom requirement: the viewport must never block user scaling.
const INDEX_HTML_URL = new URL('../../index.html', import.meta.url)
const VIEWPORT_PATTERN = /<meta\s+name="viewport"\s+content="([^"]*)"/
const ZOOM_BLOCKING_PATTERN = /user-scalable\s*=\s*no|maximum-scale/

describe('index.html viewport', () => {
  it('index.html keeps browser pinch-zoom', () => {
    const html = readFileSync(INDEX_HTML_URL, 'utf8')
    const content = VIEWPORT_PATTERN.exec(html)?.[1] ?? ''

    expect(content).toContain('width=device-width')
    expect(content).not.toMatch(ZOOM_BLOCKING_PATTERN)
  })
})
