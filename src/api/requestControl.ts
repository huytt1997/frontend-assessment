// Merges the caller's AbortSignal with a request timeout into one signal for fetch.
// The first cause wins, so a caller abort is never reported as a timeout, or the reverse.

export type AbortReason = 'timeout' | 'aborted'

export type RequestControl = {
  signal: AbortSignal
  abortReason: () => AbortReason | undefined
  dispose: () => void
}

export function startRequestControl(
  timeoutMs: number,
  callerSignal: AbortSignal | undefined,
): RequestControl {
  const controller = new AbortController()
  let reason: AbortReason | undefined

  const abortWith = (next: AbortReason) => {
    reason ??= next
    controller.abort()
  }
  const onCallerAbort = () => abortWith('aborted')
  const timer = setTimeout(() => abortWith('timeout'), timeoutMs)

  if (callerSignal?.aborted) abortWith('aborted')
  callerSignal?.addEventListener('abort', onCallerAbort, { once: true })

  return {
    signal: controller.signal,
    abortReason: () => reason,
    dispose: () => {
      clearTimeout(timer)
      callerSignal?.removeEventListener('abort', onCallerAbort)
    },
  }
}
