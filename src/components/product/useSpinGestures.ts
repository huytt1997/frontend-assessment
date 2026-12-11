import {
  useEffect,
  useEffectEvent,
  type KeyboardEventHandler,
  type RefObject,
} from 'react'
import { wrapFrameIndex } from './spinMath'
import { useSpinPointer, type SpinPointerHandlers } from './useSpinPointer'
import {
  MIN_ZOOM,
  WHEEL_ZOOM_STEP,
  fromCentre,
  keyboardZoom,
  readStageBox,
  zoomAround,
  type ZoomState,
} from './zoomPan'

export type SpinGesturesOptions = {
  stageRef: RefObject<HTMLDivElement | null>
  index: number
  count: number
  onIndexChange: (index: number) => void
  zoom: ZoomState
  onZoomChange: (zoom: ZoomState) => void
}

export type SpinGestureHandlers = SpinPointerHandlers & {
  onKeyDown: KeyboardEventHandler<HTMLCanvasElement>
}

// Arrow keys rotate at 100%: Right advances a frame, Left goes back one.
const ROTATE_KEY_STEP: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
}

// Stage input: pointer gestures from useSpinPointer, plus keys and the Ctrl+wheel zoom. The wheel
// is a native listener, because only a non-passive one may call preventDefault.
export function useSpinGestures(
  options: SpinGesturesOptions,
): SpinGestureHandlers {
  const { stageRef, index, count, onIndexChange, zoom, onZoomChange } = options
  const pointer = useSpinPointer(options)
  const zoomed = zoom.scale > MIN_ZOOM

  const onKeyDown: KeyboardEventHandler<HTMLCanvasElement> = (event) => {
    const nextZoom = keyboardZoom(
      event.key,
      zoom,
      readStageBox(stageRef.current),
    )
    const rotate = ROTATE_KEY_STEP[event.key]
    if (nextZoom !== null) {
      onZoomChange(nextZoom)
    } else if (!zoomed && rotate !== undefined) {
      onIndexChange(wrapFrameIndex(index + rotate, count))
    } else {
      return
    }
    event.preventDefault()
  }

  // A plain wheel is left to scroll the page. Ctrl+wheel zooms; a trackpad pinch arrives this way.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    if (!event.ctrlKey) return
    event.preventDefault()
    if (event.deltaY === 0) return
    const factor = event.deltaY < 0 ? WHEEL_ZOOM_STEP : 1 / WHEEL_ZOOM_STEP
    const box = readStageBox(stageRef.current)
    const focal = fromCentre(box, event.clientX, event.clientY)
    onZoomChange(zoomAround(zoom, factor, focal, box))
  })

  useEffect(() => {
    const element = stageRef.current
    if (element === null) return undefined
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      element.removeEventListener('wheel', onWheel)
    }
  }, [stageRef])

  return { ...pointer, onKeyDown }
}
