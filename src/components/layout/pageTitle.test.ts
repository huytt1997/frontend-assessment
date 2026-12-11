import { describe, expect, it } from 'vitest'
import { pageName, pageTitle } from './pageTitle'

const APP_NAME = 'Demo App'

describe('pageTitle', () => {
  it('joins the page heading and the app name', () => {
    expect(pageTitle('Components', APP_NAME)).toBe('Components · Demo App')
  })

  it('trims the heading before joining', () => {
    expect(pageTitle('  Button \n', APP_NAME)).toBe('Button · Demo App')
  })

  it('falls back to the app name when there is no heading', () => {
    expect(pageTitle(null, APP_NAME)).toBe(APP_NAME)
  })

  it('falls back to the app name when the heading is blank', () => {
    expect(pageTitle('', APP_NAME)).toBe(APP_NAME)
    expect(pageTitle('   ', APP_NAME)).toBe(APP_NAME)
  })
})

describe('pageName', () => {
  it('returns the trimmed heading, or the app name when it is missing or blank', () => {
    expect(pageName(' Data example ', APP_NAME)).toBe('Data example')
    expect(pageName(null, APP_NAME)).toBe(APP_NAME)
    expect(pageName('  ', APP_NAME)).toBe(APP_NAME)
  })
})
