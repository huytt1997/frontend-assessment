// First letter of the first word plus the first letter of the last word
// ("Ada Lovelace" -> "AL", "cher" -> "C"). Empty or blank names yield "".
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''

  const first = firstLetter(words[0])
  const last = words.length > 1 ? firstLetter(words[words.length - 1]) : ''
  return (first + last).toUpperCase()
}

function firstLetter(word: string): string {
  return [...word][0] ?? ''
}
