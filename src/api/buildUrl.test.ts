import { describe, expect, it } from 'vitest'
import { buildUrl } from './buildUrl'

describe('buildUrl', () => {
  it('joins base and path', () => {
    expect(buildUrl('/api', '/users')).toBe('/api/users')
    expect(buildUrl('/api/', 'users')).toBe('/api/users')
  })

  it('serializes query params', () => {
    expect(
      buildUrl('/api', '/users', {
        page: 2,
        q: 'a b',
        tags: ['x', 'y'],
        active: true,
      }),
    ).toBe('/api/users?page=2&q=a+b&tags=x&tags=y&active=true')
  })

  it('omits nullish params', () => {
    expect(
      buildUrl('/api', '/users', {
        skip: undefined,
        none: null,
        tags: [null, 'x', undefined],
      }),
    ).toBe('/api/users?tags=x')
  })

  it('adds no question mark when the query is empty', () => {
    expect(buildUrl('/api', '/users')).toBe('/api/users')
    expect(buildUrl('/api', '/users', {})).toBe('/api/users')
    expect(buildUrl('/api', '/users', { skip: undefined })).toBe('/api/users')
  })

  it('collapses duplicate slashes at the join', () => {
    expect(buildUrl('/api//', '//users')).toBe('/api/users')
  })

  it('keeps the path of an absolute base URL', () => {
    expect(buildUrl('https://api.example.com/v1', '/users')).toBe(
      'https://api.example.com/v1/users',
    )
  })
})
