import { VirtualList } from '@/components/ui/VirtualList'

// Showcase only: a deletable example of VirtualList with 10 000 generated rows.
// See docs/components/virtual-list.md.
const ROW_COUNT = 10000
const ROW_HEIGHT = 40
const LIST_HEIGHT = 320

type DemoRow = { id: number; title: string; detail: string }

// Deterministic: every row is derived from its index, so renders are stable.
const ROWS: readonly DemoRow[] = Array.from(
  { length: ROW_COUNT },
  (_, index) => {
    const number = index + 1
    return {
      id: number,
      title: `Row ${number}`,
      detail: number % 2 === 0 ? 'Even row' : 'Odd row',
    }
  },
)

export default function VirtualListDemo() {
  return (
    <VirtualList
      items={ROWS}
      itemHeight={ROW_HEIGHT}
      height={LIST_HEIGHT}
      label="10,000 generated rows"
      getKey={(row) => String(row.id)}
      renderItem={(row) => (
        <div className="flex h-full items-center justify-between border-b border-border px-3 text-sm">
          <span className="font-medium text-foreground">{row.title}</span>
          <span className="text-muted-foreground">{row.detail}</span>
        </div>
      )}
    />
  )
}
