// TanStack Query keys for the catalog. The search query is part of the list key, so each
// query has its own cache entry and a stale response can never answer a newer query.
export const catalogKeys = {
  all: ['catalog'] as const,
  list: (query: string) => ['catalog', 'list', query] as const,
}
