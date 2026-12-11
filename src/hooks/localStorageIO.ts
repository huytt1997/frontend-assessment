// Storage access for useLocalStorage: reads and parses untrusted stored JSON, and wraps
// every localStorage call so a storage failure becomes a warning, not an exception.

export type LocalStorageValidator<T> = (value: unknown) => value is T

export function readStored<T>(
  key: string,
  initialValue: T,
  validate: LocalStorageValidator<T> | undefined,
): T {
  return parseStored(key, readRaw(key), initialValue, validate)
}

export function parseStored<T>(
  key: string,
  raw: string | null,
  initialValue: T,
  validate: LocalStorageValidator<T> | undefined,
): T {
  if (raw === null) return initialValue
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (error) {
    warnIgnored(key, errorName(error))
    return initialValue
  }
  if (validate !== undefined && !validate(parsed)) {
    warnIgnored(key, 'ValidationRejected')
    return initialValue
  }
  // Narrow assertion at the storage boundary: without a validator, the caller vouches for T.
  return parsed as T
}

export function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    warnUnavailable(key, error)
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    warnUnavailable(key, error)
  }
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    warnUnavailable(key, error)
    return null
  }
}

function warnIgnored(key: string, reason: string): void {
  console.warn('useLocalStorage: ignoring stored value', { key, reason })
}

function warnUnavailable(key: string, error: unknown): void {
  console.warn(
    'useLocalStorage: storage unavailable, keeping value in memory',
    {
      key,
      reason: errorName(error),
    },
  )
}

// Only the error name is logged: JSON.parse messages can echo part of the input.
function errorName(error: unknown): string {
  return error instanceof Error ? error.name : 'UnknownError'
}
