import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field/Field'
import { useFieldIds } from '@/components/ui/Field/fieldIds'
import {
  controlBaseClasses,
  controlValidClasses,
} from '@/components/ui/Field/fieldStyles'
import { DEFAULT_DEBOUNCE_MS, useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/cn'

export type SearchInputProps = {
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  debounceMs?: number
  placeholder?: string
  className?: string
}

// A native type=search input, so it has the searchbox role. onSearch fires once
// per settled value after debounceMs. Clearing searches at once, and the
// debounced value for the cleared text is not reported a second time.
export function SearchInput({
  label = 'Search',
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  placeholder,
  className,
}: SearchInputProps) {
  const ids = useFieldIds()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const current = value ?? uncontrolledValue
  const debounced = useDebounce(current, debounceMs)
  // Starts at the initial value, so mounting does not trigger a search.
  const lastSearched = useRef(current)

  useEffect(() => {
    if (debounced === lastSearched.current) return
    lastSearched.current = debounced
    onSearch?.(debounced)
  }, [debounced, onSearch])

  const updateValue = (next: string) => {
    if (value === undefined) setUncontrolledValue(next)
    onValueChange?.(next)
  }

  const handleClear = () => {
    updateValue('')
    lastSearched.current = ''
    onSearch?.('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && current !== '') {
      event.preventDefault()
      handleClear()
    }
  }

  return (
    <Field id={ids.inputId} label={label} hideLabel>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={inputRef}
          id={ids.inputId}
          type="search"
          autoComplete="off"
          value={current}
          placeholder={placeholder}
          onChange={(event) => updateValue(event.target.value)}
          onKeyDown={handleKeyDown}
          className={cn(
            controlBaseClasses,
            controlValidClasses,
            'h-10 pr-9 pl-9 text-base [&::-webkit-search-cancel-button]:appearance-none',
            className,
          )}
        />
        {current !== '' ? (
          <Button
            variant="ghost"
            size="sm"
            aria-label="Clear search"
            onClick={handleClear}
            className="absolute top-1/2 right-1 -translate-y-1/2"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        ) : null}
      </div>
    </Field>
  )
}
