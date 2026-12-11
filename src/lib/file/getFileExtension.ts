// Returns the lowercase extension without its dot, or '' when there is none.
// A leading dot (dotfile) or a trailing dot does not start an extension.
export function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  if (dot <= 0 || dot === name.length - 1) return ''
  return name.slice(dot + 1).toLowerCase()
}
