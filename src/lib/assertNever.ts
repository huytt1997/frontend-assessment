// Exhaustiveness guard for switch statements over a union (type-safety §2).
export function assertNever(
  value: never,
  message = `Unhandled variant: ${String(value)}`,
): never {
  throw new Error(message)
}
