import { describe, expect, it } from 'vitest'
import { getFileType } from './getFileType'

describe('getFileType', () => {
  it('uses mime type first', () => {
    expect(getFileType({ name: 'report.txt', type: 'application/pdf' })).toBe(
      'pdf',
    )
    expect(getFileType({ name: 'data.bin', type: 'image/png' })).toBe('image')
    expect(getFileType({ name: 'data.csv', type: 'text/csv' })).toBe(
      'spreadsheet',
    )
  })

  it('accepts a File instance', () => {
    const file = new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })
    expect(getFileType(file)).toBe('pdf')
  })

  it('falls back to extension', () => {
    expect(getFileType({ name: 'photo.webp', type: '' })).toBe('image')
    expect(getFileType('clip.mp4')).toBe('video')
    expect(getFileType('sheet.xlsx')).toBe('spreadsheet')
    expect(getFileType('archive.tar.gz')).toBe('archive')
    expect(getFileType('notes.md')).toBe('text')
    expect(getFileType('letter.docx')).toBe('document')
  })

  it('returns other for unknown', () => {
    expect(getFileType('program.exe')).toBe('other')
    expect(getFileType({ name: 'x', type: 'application/x-unknown' })).toBe(
      'other',
    )
    expect(getFileType('noext')).toBe('other')
  })
})
