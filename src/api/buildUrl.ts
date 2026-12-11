export type QueryValue = string | number | boolean | null | undefined

export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>

const TRAILING_SLASHES = /\/+$/
const LEADING_SLASHES = /^\/+/

// Returns a string, not a URL object, so a relative base such as "/mock-api" works
// without an origin. Nullish values are omitted; arrays repeat the key.
export function buildUrl(
  baseUrl: string,
  path: string,
  query?: QueryParams,
): string {
  const base = baseUrl.replace(TRAILING_SLASHES, '')
  const suffix = path.replace(LEADING_SLASHES, '')
  const url = `${base}/${suffix}`
  const search = serializeQuery(query)
  return search === '' ? url : `${url}?${search}`
}

// Array.isArray does not narrow readonly arrays, so this guard does it explicitly.
function isQueryArray(
  value: QueryValue | readonly QueryValue[],
): value is readonly QueryValue[] {
  return Array.isArray(value)
}

function serializeQuery(query: QueryParams | undefined): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    const values: readonly QueryValue[] = isQueryArray(value) ? value : [value]
    for (const item of values) {
      if (item !== null && item !== undefined) params.append(key, String(item))
    }
  }
  return params.toString()
}
