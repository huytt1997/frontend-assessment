import { useEffect, useState } from 'react'

export type LoadedImageState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; image: HTMLImageElement }

type LoadOutcome = { src: string; state: LoadedImageState }

// Loads `src` into an off-DOM Image. The outcome is stored with its src and cleanup clears the
// handlers, so a load that finishes after src changed (or after unmount) is ignored.
export function useLoadedImage(src: string): LoadedImageState {
  const [outcome, setOutcome] = useState<LoadOutcome | null>(null)

  useEffect(() => {
    const image = new Image()
    image.onload = () => {
      setOutcome({ src, state: { status: 'ready', image } })
    }
    image.onerror = () => {
      setOutcome({ src, state: { status: 'error' } })
    }
    image.src = src
    return () => {
      image.onload = null
      image.onerror = null
    }
  }, [src])

  if (outcome === null || outcome.src !== src) return { status: 'loading' }
  return outcome.state
}
