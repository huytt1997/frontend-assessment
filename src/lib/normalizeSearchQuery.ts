// The backend rejects `q` longer than 100 characters (422), so the UI caps it first (D-11).
export const MAX_SEARCH_LENGTH = 100

export function normalizeSearchQuery(raw: string | null | undefined): string {
  return (raw ?? '').trim().slice(0, MAX_SEARCH_LENGTH).trimEnd()
}
