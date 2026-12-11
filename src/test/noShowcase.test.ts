// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

// The starter-kit showcase, its demo images and its mock API must not survive
// in the shipped source or the e2e suite.
const REPO_ROOT = new URL('../..', import.meta.url).pathname
const SCANNED_DIRS = ['src', 'e2e']
const FORBIDDEN_PATTERN = /showcase|demo-images|mock-api/i
const SELF_PATH = 'src/test/noShowcase.test.ts'
const TEXT_EXTENSIONS = /\.(ts|tsx|css|html|json|md)$/

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? listFiles(path) : [path]
  })
}

describe('starter-kit leftovers', () => {
  it('no showcase references remain', () => {
    const hits = SCANNED_DIRS.flatMap((dir) => listFiles(join(REPO_ROOT, dir)))
      .filter((path) => TEXT_EXTENSIONS.test(path))
      .filter((path) => relative(REPO_ROOT, path) !== SELF_PATH)
      .filter((path) => FORBIDDEN_PATTERN.test(readFileSync(path, 'utf8')))
      .map((path) => relative(REPO_ROOT, path))

    expect(hits).toEqual([])
  })
})
