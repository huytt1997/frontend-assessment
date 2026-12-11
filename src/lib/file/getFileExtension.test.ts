import { describe, expect, it } from 'vitest'
import { getFileExtension } from './getFileExtension'

describe('getFileExtension', () => {
  it('extracts lowercase extension', () => {
    expect(getFileExtension('photo.JPG')).toBe('jpg')
    expect(getFileExtension('a.tar.gz')).toBe('gz')
    expect(getFileExtension('.hidden.txt')).toBe('txt')
  })

  it('returns empty for dotfiles and no extension', () => {
    expect(getFileExtension('.gitignore')).toBe('')
    expect(getFileExtension('noext')).toBe('')
    expect(getFileExtension('trailing.')).toBe('')
    expect(getFileExtension('')).toBe('')
  })
})
