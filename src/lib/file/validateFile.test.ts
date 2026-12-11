import { describe, expect, it } from 'vitest'
import { validateFile } from './validateFile'

const makeFile = (name: string, type: string, size: number) =>
  new File(['x'.repeat(size)], name, { type })

describe('validateFile', () => {
  it('accepts matching mime, wildcard and extension', () => {
    const png = makeFile('logo.png', 'image/png', 4)
    expect(validateFile(png, { acceptedTypes: ['image/png'] })).toEqual({
      ok: true,
    })
    expect(validateFile(png, { acceptedTypes: ['image/*'] })).toEqual({
      ok: true,
    })
    expect(validateFile(png, { acceptedTypes: ['.png'] })).toEqual({ ok: true })
  })

  it('rejects wrong type', () => {
    const pdf = makeFile('doc.pdf', 'application/pdf', 4)
    const result = validateFile(pdf, { acceptedTypes: ['image/*'] })
    expect(result).toMatchObject({ ok: false, reason: 'invalid-type' })
  })

  it('does not treat a prefix as a wildcard match', () => {
    const odd = makeFile('thing.bin', 'imagex/foo', 4)
    const result = validateFile(odd, { acceptedTypes: ['image/*'] })
    expect(result).toMatchObject({ ok: false, reason: 'invalid-type' })
  })

  it('boundary at maxSizeBytes', () => {
    expect(
      validateFile(makeFile('a.txt', 'text/plain', 10), { maxSizeBytes: 10 }),
    ).toEqual({ ok: true })
    const over = validateFile(makeFile('a.txt', 'text/plain', 11), {
      maxSizeBytes: 10,
    })
    expect(over).toMatchObject({ ok: false, reason: 'too-large' })
  })

  it('reports the size limit in the message', () => {
    const over = validateFile(makeFile('a.txt', 'text/plain', 2048), {
      maxSizeBytes: 1024,
    })
    expect(over).toMatchObject({ ok: false, message: 'File exceeds 1 KB.' })
  })

  it('rejects empty file', () => {
    const result = validateFile(makeFile('a.txt', 'text/plain', 0), {})
    expect(result).toMatchObject({ ok: false, reason: 'empty' })
  })

  it('accepts any non-empty file when no rules are given', () => {
    expect(validateFile(makeFile('a.bin', '', 3), {})).toEqual({ ok: true })
  })
})
