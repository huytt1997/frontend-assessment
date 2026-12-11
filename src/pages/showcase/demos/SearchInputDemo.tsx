import { useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'

// Showcase only: a deletable usage example for SearchInput. See docs/components/forms.md.
export default function SearchInputDemo() {
  const [typed, setTyped] = useState('')
  const [searched, setSearched] = useState('')

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Debounced search</h2>
        <p className="text-sm text-muted-foreground">
          The search runs 300 ms after typing stops. Press Escape or the clear
          button to reset it at once.
        </p>
        <SearchInput
          placeholder="Search projects"
          onValueChange={setTyped}
          onSearch={setSearched}
        />
        <p className="text-sm text-muted-foreground">
          Typed: <span className="font-mono">{typed || '(empty)'}</span>
        </p>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Searched: <span className="font-mono">{searched || '(empty)'}</span>
        </p>
      </section>
    </div>
  )
}
