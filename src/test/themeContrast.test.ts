// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Text pairs from .agentic/design-brief.md (contrast table). WCAG AA for normal text: 4.5:1.
const MIN_TEXT_CONTRAST = 4.5
const TEXT_PAIRS: readonly [foreground: string, background: string][] = [
  ['foreground', 'background'],
  ['muted-foreground', 'background'],
  ['primary-foreground', 'primary'],
  ['danger', 'background'],
  ['secondary-foreground', 'secondary'],
  ['success', 'background'],
  ['warning', 'background'],
  ['info', 'background'],
]

const CSS_URL = new URL('../index.css', import.meta.url)
const THEME_BLOCK_PATTERN = /@theme static \{([\s\S]*?)\n\}/
// Captures the RGB digits of `--color-<name>: #RRGGBB` and ignores an optional alpha byte.
const COLOR_DECLARATION_PATTERN =
  /--color-([a-z-]+):\s*#([0-9a-fA-F]{6})(?:[0-9a-fA-F]{2})?\s*;/g

// WCAG 2.x relative luminance and contrast ratio constants.
const CHANNEL_MAX = 255
const LINEAR_THRESHOLD = 0.03928
const LINEAR_DIVISOR = 12.92
const GAMMA_OFFSET = 0.055
const GAMMA_SCALE = 1.055
const GAMMA_EXPONENT = 2.4
const LUMINANCE_WEIGHTS = [0.2126, 0.7152, 0.0722] as const
const CONTRAST_OFFSET = 0.05
const HEX_CHANNEL_LENGTH = 2

function readThemeColors(): Map<string, string> {
  const css = readFileSync(CSS_URL, 'utf8')
  const block = THEME_BLOCK_PATTERN.exec(css)?.[1] ?? ''
  return new Map(
    Array.from(block.matchAll(COLOR_DECLARATION_PATTERN), (match) => [
      match[1],
      match[2],
    ]),
  )
}

function channelToLinear(channel: number): number {
  const srgb = channel / CHANNEL_MAX
  return srgb <= LINEAR_THRESHOLD
    ? srgb / LINEAR_DIVISOR
    : ((srgb + GAMMA_OFFSET) / GAMMA_SCALE) ** GAMMA_EXPONENT
}

function relativeLuminance(hex: string): number {
  const channels = [0, 1, 2].map((index) => {
    const start = index * HEX_CHANNEL_LENGTH
    return parseInt(hex.slice(start, start + HEX_CHANNEL_LENGTH), 16)
  })
  return channels.reduce(
    (sum, channel, index) =>
      sum + LUMINANCE_WEIGHTS[index] * channelToLinear(channel),
    0,
  )
}

function contrastRatio(first: string, second: string): number {
  const [lighter, darker] = [
    relativeLuminance(first),
    relativeLuminance(second),
  ].sort((a, b) => b - a)
  return (lighter + CONTRAST_OFFSET) / (darker + CONTRAST_OFFSET)
}

describe('theme text pairs', () => {
  const colors = readThemeColors()

  it('defines every color the text pairs use', () => {
    const names = new Set(TEXT_PAIRS.flat())
    for (const name of names) {
      expect(colors.has(name), `--color-${name} in @theme`).toBe(true)
    }
  })

  it('theme text pairs meet WCAG AA', () => {
    for (const [foreground, background] of TEXT_PAIRS) {
      const ratio = contrastRatio(
        colors.get(foreground) ?? '',
        colors.get(background) ?? '',
      )
      expect(
        ratio,
        `${foreground} on ${background} is ${ratio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST)
    }
  })
})
