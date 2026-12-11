import type { Page } from '@playwright/test'

// Fake API origin. The production build is made with VITE_API_BASE_URL set to this value
// (playwright.config.ts), so every backend call goes through the route below.
export const E2E_API_BASE = 'http://api.e2e.test'

// A 1x1 transparent PNG, so every /img/** request gets a valid image without real assets.
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)
const OK_STATUS = 200
const NOT_FOUND_STATUS = 404
const UNPROCESSABLE_STATUS = 422
// The real backend sends CORS `*`, so cross-origin fetches from the page can read the response.
const CORS_HEADERS = { 'access-control-allow-origin': '*' }

// Catalog fixture: 150 assets, served newest first, with the backend's page and search limits.
const ASSET_COUNT = 150
const ASSET_ADJECTIVES = [
  'Oak',
  'Stella',
  'Lounge',
  'Birch',
  'Walnut',
  'Ash',
  'Linen',
  'Teak',
]
const ASSET_PROJECTS = ['Hall', 'Office', 'Atrium']
const ASSET_STATUSES = ['draft', 'review', 'approved', 'archived']
const DEFAULT_LIMIT = 48
const MAX_LIMIT = 200
const MAX_QUERY_LENGTH = 100

export type MockBackend = {
  // "METHOD /path" for every API call that no endpoint answered. Tests assert it is empty.
  unhandled: string[]
  // Query strings of every /api/assets request, in order.
  assetRequests: URLSearchParams[]
  // Delays every /api/assets answer by `ms`, to make slow responses testable.
  setAssetsDelay: (ms: number) => void
}

type Answer = { status: number; body: unknown }
const pad = (value: number, width: number) => String(value).padStart(width, '0')
// Index 1 is the oldest asset and ASSET_COUNT the newest, so the list is newest first.
const ASSETS = Array.from({ length: ASSET_COUNT }, (_, offset) => {
  const index = ASSET_COUNT - offset
  const id = `ast_${pad(index, 5)}`
  return {
    id,
    name: `${ASSET_ADJECTIVES[(index - 1) % ASSET_ADJECTIVES.length]} chair ${pad(index, 4)}`,
    project: ASSET_PROJECTS[(index - 1) % ASSET_PROJECTS.length],
    status: ASSET_STATUSES[(index - 1) % ASSET_STATUSES.length],
    created_at: new Date(Date.UTC(2026, 10, 1) + index * 60_000).toISOString(),
    width: 500,
    height: 500,
    url: `/img/assets/${id}.png`,
  }
})

function rejected(code: string, message: string): Answer {
  return { status: UNPROCESSABLE_STATUS, body: { error: { code, message } } }
}

// Mirrors GET /api/assets: limit 1-200, q up to 100 characters, numeric offset cursors.
function answerAssets(params: URLSearchParams): Answer {
  const limit = Number(params.get('limit') ?? DEFAULT_LIMIT)
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return rejected('invalid_limit', 'limit must be 1-200')
  }
  const query = params.get('q') ?? ''
  if (query.length > MAX_QUERY_LENGTH)
    return rejected('invalid_query', 'q is too long')
  const cursor = params.get('cursor')
  if (cursor !== null && !/^\d+$/.test(cursor))
    return rejected('invalid_cursor', 'bad cursor')
  const offset = cursor === null ? 0 : Number(cursor)
  const needle = query.toLowerCase()
  const matches = ASSETS.filter((asset) =>
    asset.name.toLowerCase().includes(needle),
  )
  const next = offset + limit
  return {
    status: OK_STATUS,
    body: {
      items: matches.slice(offset, next),
      next_cursor: next < matches.length ? String(next) : null,
      total: matches.length,
    },
  }
}

// Answers the fake API origin with page.route. Images are served; /api/assets is answered from
// the fixture; any other path gets a 404 error body in the backend's shape and is recorded.
export async function installMockBackend(page: Page): Promise<MockBackend> {
  let assetsDelayMs = 0
  const mock: MockBackend = {
    unhandled: [],
    assetRequests: [],
    setAssetsDelay: (ms) => {
      assetsDelayMs = ms
    },
  }

  await page.route(`${E2E_API_BASE}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const { pathname } = url
    const fulfill = (answer: Answer) =>
      route.fulfill({
        status: answer.status,
        contentType: 'application/json',
        headers: CORS_HEADERS,
        body: JSON.stringify(answer.body),
      })

    if (request.method() === 'GET' && pathname.startsWith('/img/')) {
      await route.fulfill({
        status: OK_STATUS,
        contentType: 'image/png',
        headers: CORS_HEADERS,
        body: TINY_PNG,
      })
      return
    }
    if (request.method() === 'GET' && pathname === '/api/assets') {
      mock.assetRequests.push(url.searchParams)
      if (assetsDelayMs > 0)
        await new Promise((resolve) => setTimeout(resolve, assetsDelayMs))
      await fulfill(answerAssets(url.searchParams))
      return
    }

    mock.unhandled.push(`${request.method()} ${pathname}`)
    await fulfill({
      status: NOT_FOUND_STATUS,
      body: {
        error: {
          code: 'not_found',
          message: `unmocked ${request.method()} ${pathname}`,
        },
      },
    })
  })

  return mock
}
