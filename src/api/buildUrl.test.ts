import { describe, expect, it } from 'vitest'
import { buildUrl } from './buildUrl'

describe('buildUrl', () => {
  it('joins base and path', () => {
    expect(buildUrl('/mock-api', '/users')).toBe('/mock-api/users')
    expect(buildUrl('/mock-api/', 'users')).toBe('/mock-api/users')
  })

  it('serializes query params', () => {
    expect(
      buildUrl('/mock-api', '/users', {
        page: 2,
        q: 'a b',
        tags: ['x', 'y'],
        active: true,
      }),
    ).toBe('/mock-api/users?page=2&q=a+b&tags=x&tags=y&active=true')
  })

  it('omits nullish params', () => {
    expect(
      buildUrl('/mock-api', '/users', {
        skip: undefined,
        none: null,
        tags: [null, 'x', undefined],
      }),
    ).toBe('/mock-api/users?tags=x')
  })

  it('adds no question mark when the query is empty', () => {
    expect(buildUrl('/mock-api', '/users')).toBe('/mock-api/users')
    expect(buildUrl('/mock-api', '/users', {})).toBe('/mock-api/users')
    expect(buildUrl('/mock-api', '/users', { skip: undefined })).toBe(
      '/mock-api/users',
    )
  })

  it('collapses duplicate slashes at the join', () => {
    expect(buildUrl('/mock-api//', '//users')).toBe('/mock-api/users')
  })

  it('keeps the path of an absolute base URL', () => {
    expect(buildUrl('https://api.example.com/v1', '/users')).toBe(
      'https://api.example.com/v1/users',
    )
  })
})
