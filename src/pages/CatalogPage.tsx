import { useProductCatalog } from '@/api/catalog/useProductCatalog'
import { CatalogResults } from '@/components/catalog/CatalogResults'
import { CatalogToolbar } from '@/components/catalog/CatalogToolbar'
import { PageHeader } from '@/components/ui/PageHeader'
import { useCatalogSearchParam } from '@/hooks/useCatalogSearchParam'
import { formatNumber } from '@/lib/format'
import type { ProductCatalog } from '@/api/catalog/useProductCatalog'

const SEARCH_SCROLL_TOP = 0

// Summary above the grid: "10,000 products", or "N results for “q”" while searching.
function catalogSummary(query: string, catalog: ProductCatalog): string {
  if (catalog.status !== 'success' || catalog.total === undefined) return ''
  if (query === '') return `${formatNumber(catalog.total)} products`
  if (catalog.products.length === 0) return ''
  const noun = catalog.total === 1 ? 'result' : 'results'
  return `${formatNumber(catalog.total)} ${noun} for “${query}”`
}

export function CatalogPage() {
  const [query, setQuery] = useCatalogSearchParam()
  const catalog = useProductCatalog(query)

  const handleSearch = (next: string) => {
    setQuery(next)
    window.scrollTo({ top: SEARCH_SCROLL_TOP })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Catalog" />
      <CatalogToolbar
        query={query}
        summary={catalogSummary(query, catalog)}
        onSearch={handleSearch}
      />
      <CatalogResults
        catalog={catalog}
        query={query}
        onClearSearch={() => {
          handleSearch('')
        }}
      />
    </div>
  )
}
