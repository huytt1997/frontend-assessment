// A small class-name joiner. It does not resolve conflicting Tailwind utilities
// (no tailwind-merge): components expose variants instead of override-by-className.
export type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | ClassValue[]
  | Record<string, boolean | null | undefined>

export function cn(...inputs: ClassValue[]): string {
  return inputs.flatMap(toTokens).join(' ')
}

function toTokens(value: ClassValue): string[] {
  if (!value) return []
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).split(/\s+/).filter(Boolean)
  }
  if (Array.isArray(value)) return value.flatMap(toTokens)
  return Object.entries(value)
    .filter(([, enabled]) => Boolean(enabled))
    .map(([name]) => name)
}
