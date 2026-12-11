import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import {
  parseStored,
  readStored,
  removeStorage,
  writeStorage,
  type LocalStorageValidator,
} from '@/hooks/localStorageIO'

export interface LocalStorageOptions<T> {
  // Without a validator the stored JSON is trusted to match T. Pass one for untrusted or
  // evolving data: a value it rejects is discarded and the initial value is used.
  validate?: LocalStorageValidator<T>
}

export type SetLocalStorageValue<T> = (value: T | ((previous: T) => T)) => void

interface StoredEntry<T> {
  key: string
  value: T
  // True only after a local set(), so the effect below persists exactly our own writes.
  dirty: boolean
}

// Persistent state backed by localStorage. Values are JSON-encoded. Stored data is
// untrusted, so corrupt or rejected data falls back to the initial value. Storage failures
// (quota, private mode) keep the value in memory. Warnings name the key and the error type
// only, never the stored value. Use this for non-sensitive data only (security §4).
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: LocalStorageOptions<T> = {},
): readonly [T, SetLocalStorageValue<T>, () => void] {
  const { validate } = options
  const [entry, setEntry] = useState<StoredEntry<T>>(() => ({
    key,
    value: readStored(key, initialValue, validate),
    dirty: false,
  }))

  // Reload when the key changes, during render, so the first render with the new key is right.
  let current = entry
  if (entry.key !== key) {
    current = {
      key,
      value: readStored(key, initialValue, validate),
      dirty: false,
    }
    setEntry(current)
  }

  useEffect(() => {
    if (entry.dirty) writeStorage(entry.key, entry.value)
  }, [entry])

  // Reads the latest initialValue and validator without re-subscribing on every render.
  const onStorage = useEffectEvent((event: StorageEvent) => {
    if (event.key !== null && event.key !== key) return
    if (event.storageArea !== null && event.storageArea !== window.localStorage)
      return
    const raw = event.key === null ? null : event.newValue
    setEntry({
      key,
      value: parseStored(key, raw, initialValue, validate),
      dirty: false,
    })
  })

  useEffect(() => {
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
    }
  }, [key])

  const setValue = useCallback<SetLocalStorageValue<T>>(
    (action) => {
      setEntry((previous) => ({
        key,
        value: isUpdater(action) ? action(previous.value) : action,
        dirty: true,
      }))
    },
    [key],
  )

  const removeValue = useCallback(() => {
    removeStorage(key)
    setEntry({ key, value: initialValue, dirty: false })
  }, [key, initialValue])

  return [current.value, setValue, removeValue] as const
}

function isUpdater<T>(
  action: T | ((previous: T) => T),
): action is (previous: T) => T {
  return typeof action === 'function'
}
